import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const CLI = fileURLToPath(import.meta.resolve('#src/agentHook.ts'));
const TOOLS = ['oxlint', 'check-repo', 'check-doc-links', 'check-tree', 'stylelint'];

const APP_MANIFEST = JSON.stringify({
  name: 'app',
  devDependencies: { '@brutalway/check-repo': '1.0.0', '@brutalway/check-doc-links': '1.0.0' },
});

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'agent-hook-'));
  const withTools: Record<string, string> = { 'package.json': APP_MANIFEST, ...files };
  for (const tool of TOOLS) {
    withTools[`node_modules/.bin/${tool}`] = [
      '#!/bin/sh',
      `echo "${tool} $* in \${PWD#${root}}"`,
      `echo "${tool} says no" >&2`,
      `case " $FAILING " in *" ${tool} "*) exit 1;; esac`,
      '',
    ].join('\n');
  }
  for (const [path, content] of Object.entries(withTools)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  for (const tool of TOOLS) chmodSync(join(root, `node_modules/.bin/${tool}`), 0o755);
  return root;
}

type Run = {
  cwd: string;
  input: unknown;
  args?: string[];
  failing?: string[];
  projectDir?: string;
};

function run({ cwd, input, args = [], failing = [], projectDir }: Run): {
  status: number | null;
  stdout: string;
  stderr: string;
} {
  const { CLAUDE_PROJECT_DIR: _ignored, ...inherited } = process.env;
  const env: NodeJS.ProcessEnv = { ...inherited, FAILING: failing.join(' ') };
  if (projectDir !== undefined) env['CLAUDE_PROJECT_DIR'] = projectDir;
  const result = spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    env,
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  const stderr = result.stderr.replace(HINT_PATTERN, '<upstream report hint>\n');
  return { status: result.status, stdout: result.stdout, stderr };
}

const HINT_PATTERN = /If a check is wrong here, [^\n]*\/issues\/new\/choose\.\n$/u;

function reported(found: string): string {
  return `${found}\n\nFix them before going on.\n<upstream report hint>\n`;
}

function edit(file: string, toolName = 'Edit', event = 'PostToolUse'): unknown {
  return { hook_event_name: event, tool_name: toolName, tool_input: { file_path: file } };
}

describe('brutal-agent-hook', () => {
  it('says nothing and exits with 0 when the checks pass', () => {
    const root = project({ 'oxlint.config.ts': '', 'src/a.ts': '' });
    assert.deepEqual(run({ cwd: root, input: edit(join(root, 'src/a.ts'), 'Write') }), {
      status: 0,
      stdout: '',
      stderr: '',
    });
  });

  it('sends back a failing oxlint, run from the nearest config, and exits with 2', () => {
    const root = project({
      'oxlint.config.ts': '',
      'web/oxlint.config.ts': '',
      'web/src/a.tsx': '',
    });
    assert.deepEqual(run({ cwd: root, input: edit('web/src/a.tsx'), failing: ['oxlint'] }), {
      status: 2,
      stdout: '',
      stderr: reported(
        `oxlint found problems in web/src/a.tsx:
oxlint --type-aware src/a.tsx in /web
oxlint says no`,
      ),
    });
  });

  it('runs check-repo, check-doc-links and check-tree on a created file', () => {
    const root = project({ 'oxlint.config.ts': '', 'web/src/a.ts': '' });
    assert.deepEqual(
      run({
        cwd: root,
        input: edit(join(root, 'web/src/a.ts'), 'Write'),
        args: ['--tree', 'web/src', '--tree', 'web'],
        failing: ['check-repo', 'check-doc-links', 'check-tree'],
      }),
      {
        status: 2,
        stdout: '',
        stderr: `check-repo found problems in the repository:
check-repo  in 
check-repo says no

check-doc-links found problems in the docs:
check-doc-links --local in 
check-doc-links says no

check-tree found problems in web/src:
check-tree web/src in 
check-tree says no

check-tree found problems in web:
check-tree web in 
check-tree says no

Fix them before going on.
<upstream report hint>
`,
      },
    );
  });

  it('lints stylesheets only when the project configures stylelint', () => {
    const withConfig = project({
      'package.json': '{ "stylelint": { "extends": "x" } }',
      'src/a.css': '',
    });
    assert.deepEqual(
      run({ cwd: withConfig, input: edit(join(withConfig, 'src/a.css')), failing: ['stylelint'] }),
      {
        status: 2,
        stdout: '',
        stderr: reported(
          'stylelint found problems in src/a.css:\nstylelint src/a.css in \nstylelint says no',
        ),
      },
    );
    const withoutConfig = project({ 'src/a.css': '' });
    assert.deepEqual(
      run({
        cwd: withoutConfig,
        input: edit(join(withoutConfig, 'src/a.css')),
        failing: ['stylelint'],
      }),
      { status: 0, stdout: '', stderr: '' },
    );
  });

  it('takes the project root from --root, then from CLAUDE_PROJECT_DIR', () => {
    const root = project({ 'oxlint.config.ts': '', 'src/a.ts': '' });
    const elsewhere = mkdtempSync(join(tmpdir(), 'agent-hook-'));
    const expected = {
      status: 2,
      stdout: '',
      stderr: reported(
        'oxlint found problems in src/a.ts:\noxlint --type-aware src/a.ts in \noxlint says no',
      ),
    };
    assert.deepEqual(
      run({
        cwd: elsewhere,
        input: edit('src/a.ts'),
        args: ['--root', root],
        failing: ['oxlint'],
        projectDir: elsewhere,
      }),
      expected,
    );
    assert.deepEqual(
      run({ cwd: elsewhere, input: edit('src/a.ts'), failing: ['oxlint'], projectDir: root }),
      expected,
    );
  });

  it('says which command could not start, and from which root, when the root is missing', () => {
    const missing = join(mkdtempSync(join(tmpdir(), 'agent-hook-')), 'missing');
    const { status, stderr } = run({
      cwd: tmpdir(),
      input: edit(join(missing, 'src/a.ts')),
      args: ['--root', missing],
    });
    assert.equal(status, 2);
    assert.match(stderr, /^Could not start npx --no-install oxlint --type-aware src\/a\.ts in /u);
    assert.ok(
      stderr.endsWith(` in ${missing}, the project root is ${missing}: spawnSync npx ENOENT\n`),
    );
  });

  it('ignores files outside the project, in node_modules, or without a path', () => {
    const root = project({ 'oxlint.config.ts': '' });
    const failing = ['oxlint', 'check-repo', 'check-doc-links', 'check-tree'];
    assert.deepEqual(run({ cwd: root, input: edit('/elsewhere/src/a.ts', 'Write'), failing }), {
      status: 0,
      stdout: '',
      stderr: '',
    });
    assert.deepEqual(
      run({ cwd: root, input: edit(join(root, 'node_modules/x/a.ts'), 'Write'), failing }),
      { status: 0, stdout: '', stderr: '' },
    );
    assert.deepEqual(run({ cwd: root, input: { tool_name: 'Write' }, failing }), {
      status: 0,
      stdout: '',
      stderr: '',
    });
  });

  it('refuses an edit under a vendored folder, and checks nothing there after', () => {
    const root = project({
      'oxlint.config.ts': '',
      'third-party/shadcn/button.tsx': '',
      'third-party/magic/orb.tsx': '',
    });
    const failing = ['oxlint', 'check-repo', 'check-doc-links', 'check-tree'];
    const args = ['--vendored', 'third-party'];
    const shadcn = run({
      cwd: root,
      input: edit(join(root, 'third-party/shadcn/button.tsx'), 'Edit', 'PreToolUse'),
      args,
      failing,
    });
    assert.equal(shadcn.status, 2);
    assert.equal(shadcn.stdout, '');
    assert.match(shadcn.stderr, /^third-party\/shadcn\/button\.tsx was copied from a registry/u);
    assert.match(
      shadcn.stderr,
      /never edited by hand, so the registry can replace it at any time\./u,
    );
    assert.match(shadcn.stderr, /run npx shadcn add button --overwrite\./u);
    assert.match(shadcn.stderr, /To change how it looks, edit the tokens or add a rule on its/u);
    assert.match(shadcn.stderr, /data-slot in src\/app\/globals\.css, or pass a class from/u);
    const magic = run({
      cwd: root,
      input: edit(join(root, 'third-party/magic/orb.tsx'), 'Write', 'PreToolUse'),
      args: ['--vendored', 'third-party/'],
      failing,
    });
    assert.equal(magic.status, 2);
    assert.equal(magic.stdout, '');
    assert.match(magic.stderr, /^third-party\/magic\/orb\.tsx was copied from a registry into/u);
    assert.match(magic.stderr, /Run the registry's CLI again to update it, and write your own/u);
    assert.deepEqual(
      run({
        cwd: root,
        input: edit(join(root, 'third-party/shadcn/button.tsx'), 'Write'),
        args,
        failing,
      }),
      { status: 0, stdout: '', stderr: '' },
    );
    assert.deepEqual(
      run({ cwd: root, input: edit(join(root, 'src/a.ts'), 'Write', 'PreToolUse'), args, failing }),
      { status: 0, stdout: '', stderr: '' },
    );
  });
});
