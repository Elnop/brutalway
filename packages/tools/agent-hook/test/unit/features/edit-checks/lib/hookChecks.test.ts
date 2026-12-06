import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { hookChecks } from '#src/features/edit-checks/lib/hookChecks.ts';

const BOTH_TOOLS = JSON.stringify({
  devDependencies: { '@brutalway/check-repo': '1.0.0', '@brutalway/check-doc-links': '1.0.0' },
});

function project(files: string[], manifest?: string): string {
  const root = mkdtempSync(join(tmpdir(), 'hook-'));
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), '');
  }
  if (manifest !== undefined) writeFileSync(join(root, 'package.json'), manifest);
  return root;
}

function commandsOf(root: string, file: string, created: boolean) {
  return hookChecks(root, { file: join(root, file), created }, { trees: ['web/src'] }).map(
    (check) => [check.command, ...check.args],
  );
}

describe('hookChecks', () => {
  it('an edited TypeScript file is linted from the root config', () => {
    const root = project(['oxlint.config.ts', 'src/a.ts']);
    assert.deepEqual(
      hookChecks(root, { file: join(root, 'src/a.ts'), created: false }, { trees: ['src'] }),
      [
        {
          label: 'oxlint found problems in src/a.ts',
          command: 'oxlint',
          args: ['--type-aware', 'src/a.ts'],
          cwd: root,
        },
      ],
    );
  });

  it('a file under a workspace is linted from the nearest oxlint config', () => {
    const root = project(['oxlint.config.ts', 'web/oxlint.config.ts', 'web/src/a.tsx']);
    const [oxlint] = hookChecks(
      root,
      { file: join(root, 'web/src/a.tsx'), created: false },
      { trees: [] },
    );
    assert.deepEqual(oxlint, {
      label: 'oxlint found problems in web/src/a.tsx',
      command: 'oxlint',
      args: ['--type-aware', 'src/a.tsx'],
      cwd: join(root, 'web'),
    });
  });

  it('a created file also runs check-repo, check-doc-links and check-tree', () => {
    const root = project(['oxlint.config.ts', 'web/src/a.ts'], BOTH_TOOLS);
    const checks = hookChecks(
      root,
      { file: join(root, 'web/src/a.ts'), created: true },
      { trees: ['web/src', 'src'] },
    );
    assert.deepEqual(
      checks.map((check) => [check.command, ...check.args]),
      [
        ['oxlint', '--type-aware', 'web/src/a.ts'],
        ['check-repo'],
        ['check-doc-links', '--local'],
        ['check-tree', 'web/src'],
      ],
    );
  });

  it('a test created in the test/ folder next to a tree runs check-tree on that tree', () => {
    const root = project(['oxlint.config.ts', 'web/test/unit/a.test.ts', 'test/unit/b.test.ts']);
    const trees = { trees: ['web/src', 'src'] };
    function commands(file: string) {
      return hookChecks(root, { file: join(root, file), created: true }, trees)
        .filter((check) => check.command === 'check-tree')
        .map((check) => check.args);
    }
    assert.deepEqual(commands('web/test/unit/a.test.ts'), [['web/src']]);
    assert.deepEqual(commands('test/unit/b.test.ts'), [['src']]);
  });

  it('an edited Markdown file runs check-doc-links only, a created one runs both', () => {
    const root = project(['docs/a.md'], BOTH_TOOLS);
    assert.deepEqual(commandsOf(root, 'docs/a.md', false), [['check-doc-links', '--local']]);
    assert.deepEqual(commandsOf(root, 'docs/a.md', true), [
      ['check-repo'],
      ['check-doc-links', '--local'],
    ]);
  });

  it('an edited TypeScript file runs neither check-repo nor check-doc-links', () => {
    const root = project(['oxlint.config.ts', 'web/src/a.ts'], BOTH_TOOLS);
    assert.deepEqual(commandsOf(root, 'web/src/a.ts', false), [
      ['oxlint', '--type-aware', 'web/src/a.ts'],
    ]);
  });

  it('check-repo and check-doc-links run only when the project depends on them', () => {
    const noDependency = project(['docs/a.md'], '{ "name": "app" }');
    assert.deepEqual(commandsOf(noDependency, 'docs/a.md', true), []);
    const noManifest = project(['docs/a.md']);
    assert.deepEqual(commandsOf(noManifest, 'docs/a.md', true), []);
  });

  it('an edited stylesheet runs stylelint when the project configures it', () => {
    const withConfig = project(['package.json', 'src/a.module.css']);
    writeFileSync(
      join(withConfig, 'package.json'),
      '{ "stylelint": { "extends": "@brutalway/stylelint-config" } }',
    );
    assert.deepEqual(
      hookChecks(
        withConfig,
        { file: join(withConfig, 'src/a.module.css'), created: false },
        { trees: ['src'] },
      ),
      [
        {
          label: 'stylelint found problems in src/a.module.css',
          command: 'stylelint',
          args: ['src/a.module.css'],
          cwd: withConfig,
        },
      ],
    );
    const withoutConfig = project(['package.json', 'src/a.css']);
    assert.deepEqual(
      hookChecks(
        withoutConfig,
        { file: join(withoutConfig, 'src/a.css'), created: false },
        { trees: ['src'] },
      ),
      [],
    );
  });

  it('files outside the project or in node_modules are ignored', () => {
    const root = project(['oxlint.config.ts']);
    assert.deepEqual(
      hookChecks(root, { file: '/elsewhere/a.ts', created: true }, { trees: ['src'] }),
      [],
    );
    assert.deepEqual(
      hookChecks(
        root,
        { file: join(root, 'node_modules/x/a.ts'), created: true },
        { trees: ['src'] },
      ),
      [],
    );
    assert.deepEqual(hookChecks(root, { file: '', created: true }, { trees: ['src'] }), []);
  });

  it('a file under a vendored folder gets no check', () => {
    const root = project(['oxlint.config.ts', 'third-party/shadcn/button.tsx'], BOTH_TOOLS);
    assert.deepEqual(
      hookChecks(
        root,
        { file: join(root, 'third-party/shadcn/button.tsx'), created: true },
        { trees: ['src'], vendored: ['third-party'] },
      ),
      [],
    );
  });
});
