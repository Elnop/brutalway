import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const CLI = fileURLToPath(import.meta.resolve('#src/checkTree.ts'));
const ONLY_USED_TAIL = /, its test following it under test\/unit or test\/integration$/u;
const INTEGRATION_HEAD = /^test\/integration\/features\/cart\/lib\/checkout\.test\.ts imports /u;
const TAX_TAIL = /src\/features\/cart\/lib\/tax\.ts, which /u;
const GROUPS_HEAD = /groups of files that never import each other /u;
const GROUPS_TAIL = /: split it into one shared feature per group$/u;
const SINGLE_CHILD = 'holds a single child: move it up one level and delete the folder';
const KNOWN_FILE = /^\.check-tree-known-violations\.json /u;
const NO_SOURCE_HINT = /a test sits at the path of its source, under test\/unit, move it /u;

function project(
  files: string[],
  folders: string[] = [],
  sources: Record<string, string> = {},
): string {
  const root = mkdtempSync(join(tmpdir(), 'check-tree-'));
  writeFileSync(join(root, '.dependency-cruiser.cjs'), 'module.exports = {};');
  for (const folder of folders) mkdirSync(join(root, folder), { recursive: true });
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), sources[file] ?? '');
  }
  return root;
}

type Run = { status: number | null; stdout: string; lines: string[] };

function run(cwd: string, args: string[] = []): Run {
  const result = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8' });
  return {
    status: result.status,
    stdout: result.stdout,
    lines: result.stderr.split('\n').filter((line) => line !== ''),
  };
}

function assertRun(actual: Run, status: number, expected: (string | RegExp[])[]): void {
  assert.deepEqual([actual.status, actual.stdout], [status, '']);
  assert.equal(actual.lines.length, expected.length);
  for (const [index, line] of expected.entries()) {
    const message = actual.lines[index] ?? '';
    if (typeof line === 'string') assert.equal(message, line);
    else for (const pattern of line) assert.match(message, pattern);
  }
}

function importsOf(files: string[]): string {
  return files.map((file) => `import '../../shared/features/${file}';`).join('\n');
}

function textGroups(count: number): string {
  const names = ['Env.ts', 'Keys.ts', 'Types.ts'].map((name) => `t/${name}`);
  const imports = importsOf(names);
  return project(
    [
      'src/features/a/A.ts',
      'src/features/b/B.ts',
      ...names.slice(0, count).map((name) => `src/shared/features/${name}`),
    ],
    [],
    { 'src/features/a/A.ts': imports, 'src/features/b/B.ts': imports },
  );
}

describe('check-tree', () => {
  it('reports an integration test that imports more of src than its entry does', () => {
    const root = project(
      [
        'src/features/cart/lib/checkout.ts',
        'src/features/cart/lib/price.ts',
        'src/features/cart/lib/tax.ts',
        'test/integration/features/cart/lib/checkout.test.ts',
      ],
      [],
      {
        'src/features/cart/lib/checkout.ts': "import './price.ts';",
        'test/integration/features/cart/lib/checkout.test.ts': ['checkout', 'price', 'tax']
          .map((name) => `import '../../../../../src/features/cart/lib/${name}.ts';`)
          .join('\n'),
      },
    );
    try {
      assertRun(run(root, ['src']), 1, [[INTEGRATION_HEAD, TAX_TAIL]]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('prints nothing and exits with 0 on a conforming tree', () => {
    const root = project([
      'src/app/App.tsx',
      'src/features/feature/lib/a.ts',
      'src/features/feature/lib/b.ts',
      'src/features/feature/styles/a.css',
      'src/features/feature/styles/b.css',
    ]);
    assert.deepEqual(run(root, ['src']), { status: 0, stdout: '', lines: [] });
  });

  it('prints one line per problem and exits with 1', () => {
    const root = project(
      [
        'web/a.css',
        'web/b.css',
        'web/shared/features/text/lib/a.ts',
        'web/features/f/cartTypes.ts',
        'web/features/f/userTypes.ts',
        'web/shared/client.ts',
      ],
      ['web/features/empty'],
    );
    assertRun(run(root, ['web']), 1, [
      'web holds 2 styles files (a.css, b.css): move them into styles/',
      'web/features/empty is empty: delete it',
      'web/features/f holds 2 types files (cartTypes.ts, userTypes.ts): move them into types/',
      [
        /^web\/shared holds client\.ts: shared\/ holds features\/ and domains\/ and no file, /u,
        /move each file into the shared feature of its concept$/u,
      ],
      `web/shared/features/text/lib ${SINGLE_CHILD}`,
    ]);
  });

  it('checks src when no folder is given', () => {
    const root = project(['src/shared/features/text/lib/a.ts']);
    assert.deepEqual(run(root), {
      status: 1,
      stdout: '',
      lines: [`src/shared/features/text/lib ${SINGLE_CHILD}`],
    });
  });

  it('refuses the project root, which holds src/, instead of skipping the shared checks', () => {
    const root = project(['src/shared/features/foo/foo.ts', 'src/features/a/a.ts'], [], {
      'src/features/a/a.ts': "import '../../shared/features/foo/foo.ts';",
    });
    assertRun(run(root, ['.']), 1, [
      '. holds src/: check-tree takes the source folder, not the project root, run check-tree src',
    ]);
  });

  it('replaces the kind folders with --categories', () => {
    const root = project([
      'src/features/text/utils/b.ts',
      'src/features/text/hooks/useA.ts',
      'src/features/text/hooks/useB.ts',
    ]);
    assert.deepEqual(run(root, ['src', '--categories', 'utils, hooks']), {
      status: 1,
      stdout: '',
      lines: [
        'src/features/text/utils holds a single child: move it up one level and delete the folder',
      ],
    });
  });
  it('replaces the platforms of the variants with --platforms', () => {
    const root = project(['src/features/a/alert.ts', 'src/features/a/alert.tv.ts']);
    assert.deepEqual(run(root, ['src']), {
      status: 1,
      stdout: '',
      lines: ['src/features/a holds 2 lib files (alert.ts, alert.tv.ts): move them into lib/'],
    });
    assert.deepEqual(run(root, ['src', '--platforms', 'tv, web']), {
      status: 0,
      stdout: '',
      lines: [],
    });
  });

  it('reads its options from the "check-tree" key of package.json, a flag wins', () => {
    const root = project(
      [
        'package.json',
        'src/cli.ts',
        'src/plugin.ts',
        'src/features/a/alert.ts',
        'src/features/a/alert.tv.ts',
      ],
      [],
      {
        'package.json': JSON.stringify({ 'check-tree': { rootEntries: true, platforms: ['tv'] } }),
      },
    );
    assert.deepEqual(run(root, ['src']), { status: 0, stdout: '', lines: [] });
    assert.deepEqual(run(root, ['src', '--platforms', 'web']), {
      status: 1,
      stdout: '',
      lines: ['src/features/a holds 2 lib files (alert.ts, alert.tv.ts): move them into lib/'],
    });
  });

  it('stops with a message when the "check-tree" key of package.json is not a valid config', () => {
    const root = project(['package.json', 'src/app/App.tsx'], [], {
      'package.json': JSON.stringify({ 'check-tree': { rootEntries: 'yes' } }),
    });
    assertRun(run(root, ['src']), 1, [
      [
        /^the "check-tree" key of package\.json holds an object with categories /u,
        /\(a list of strings\), rootEntries \(a boolean\) and platforms \(a list of strings\), /u,
        /all optional$/u,
      ],
    ]);
  });

  it('with --root-entries, leaves the files at the root where they are and checks the rest', () => {
    const root = project([
      'src/cli.ts',
      'src/plugin.ts',
      'src/ReactConfig.ts',
      'src/HooksConfig.ts',
      'src/features/a/one.ts',
      'src/features/a/two.ts',
    ]);
    assert.deepEqual(run(root, ['src', '--root-entries']), {
      status: 1,
      stdout: '',
      lines: ['src/features/a holds 2 lib files (one.ts, two.ts): move them into lib/'],
    });
    assert.equal(run(root, ['src']).lines.length, 3);
  });

  it('reports a file only one feature uses and a shared feature of unlinked files', () => {
    const root = project(
      [
        'src/features/a/A.ts',
        'src/features/b/B.ts',
        'src/shared/features/text/f.ts',
        'src/shared/features/text/Types.ts',
        'src/shared/features/slugs/SlugTypes.ts',
      ],
      [],
      {
        'src/features/a/A.ts': importsOf(['text/f.ts', 'text/Types.ts', 'slugs/SlugTypes.ts']),
        'src/features/b/B.ts': importsOf(['text/f.ts']),
      },
    );
    assertRun(run(root, ['src']), 1, [
      [
        /^src\/shared\/features\/slugs\/SlugTypes\.ts is only used by src\/features\/a: /u,
        /move it into /u,
        /src\/features\/a, its test following it under test\/unit or test\/integration$/u,
      ],
      [
        /^src\/shared\/features\/text\/Types\.ts is only used by src\/features\/a: move it into /u,
        ONLY_USED_TAIL,
      ],
      [
        /^src\/shared\/features\/text holds 2 /u,
        GROUPS_HEAD,
        /\(f\.ts\) \(Types\.ts\)/u,
        GROUPS_TAIL,
      ],
    ]);
  });

  it('with --fix, moves the tests with one place to go, prints the moves, reports the rest', () => {
    const root = project([
      'src/features/a/A.tsx',
      'src/features/a/A.test.tsx',
      'src/features/b/lib/format.ts',
      'src/features/b/lib/slug.ts',
      'test/unit/features/old/format.test.ts',
      'test/unit/features/a/g.test.ts',
    ]);
    const fixed = run(root, ['src', '--fix']);
    assert.equal(fixed.status, 1);
    assert.equal(
      fixed.stdout,
      `moved src/features/a/A.test.tsx to test/unit/features/a/A.test.tsx
moved test/unit/features/old/format.test.ts to test/unit/features/b/lib/format.test.ts
`,
    );
    assertRun({ ...fixed, stdout: '' }, 1, [
      [
        /^test\/unit\/features\/a\/g\.test\.ts has no source named g in src\/features\/a: /u,
        NO_SOURCE_HINT,
        /or delete it$/u,
      ],
    ]);
    assert.equal(existsSync(join(root, 'test/unit/features/old')), false);
    assert.equal(existsSync(join(root, 'test/unit/features/b/lib/format.test.ts')), true);
  });

  it('with --fix, keeps test/integration like test/unit when its last test moves out', () => {
    const root = project([
      'src/features/a/a.ts',
      'test/integration/features/old/a.test.ts',
      'test/unit/features/old/u.test.ts',
    ]);
    run(root, ['src', '--fix']);
    assert.equal(existsSync(join(root, 'test/integration')), true);
    assert.equal(existsSync(join(root, 'test/unit')), true);
    assert.equal(existsSync(join(root, 'test/integration/features/a/a.test.ts')), true);
  });

  it('with --fix, leaves the known violations where they are', () => {
    const root = project(['src/features/a/A.tsx', 'src/features/a/A.test.tsx']);
    writeFileSync(
      join(root, '.check-tree-known-violations.json'),
      JSON.stringify([{ rule: 'test-in-source', path: 'src/features/a/A.test.tsx' }]),
    );
    assert.deepEqual(run(root, ['src', '--fix']), { status: 0, stdout: '', lines: [] });
    assert.equal(existsSync(join(root, 'src/features/a/A.test.tsx')), true);
  });

  it('with --write-known-violations, writes the rule, path and count of each violation', () => {
    const root = project(
      ['src/shared/features/text/lib/a.ts', 'src/shared/a.ts', 'src/shared/b.ts'],
      ['src/features/empty'],
    );
    assert.deepEqual(run(root, ['src', '--write-known-violations']), {
      status: 0,
      stdout: '',
      lines: [],
    });
    assert.deepEqual(
      JSON.parse(readFileSync(join(root, '.check-tree-known-violations.json'), 'utf8')),
      [
        { rule: 'empty-folder', path: 'src/features/empty' },
        { rule: 'shared-root-files', path: 'src/shared', count: 2 },
        { rule: 'single-child', path: 'src/shared/features/text/lib' },
      ],
    );
    assert.deepEqual(run(root, ['src']), { status: 0, stdout: '', lines: [] });
  });

  it('reports a file that does not belong in a kind folder, until it is written as known', () => {
    const root = project(['src/features/a/styles/a.module.css', 'src/features/a/styles/b.css']);
    assertRun(run(root, ['src']), 1, [
      [
        /^src\/features\/a\/styles\/a\.module\.css: A styles\/ folder only holds stylesheets: /u,
        /move this file next to its code\.$/u,
      ],
    ]);
    run(root, ['src', '--write-known-violations']);
    assert.deepEqual(run(root, ['src']), { status: 0, stdout: '', lines: [] });
  });

  it('reports a violation missing from the known-violations file, and a fixed entry', () => {
    const root = project(['src/shared/features/text/lib/a.ts'], ['src/features/empty']);
    writeFileSync(
      join(root, '.check-tree-known-violations.json'),
      JSON.stringify([
        { rule: 'empty-folder', path: 'src/features/empty' },
        { rule: 'empty-folder', path: 'src/features/gone' },
      ]),
    );
    assertRun(run(root, ['src']), 1, [
      `src/shared/features/text/lib ${SINGLE_CHILD}`,
      [
        KNOWN_FILE,
        /lists empty-folder for src\/features\/gone, which no longer happens: /u,
        /delete the entry or run check-tree with --shrink-known-violations$/u,
      ],
    ]);
  });

  it('keeps a known violation while its count does not grow, reports it once it does', () => {
    const known = JSON.stringify([
      { rule: 'shared-feature-groups', path: 'src/shared/features/t', count: 2 },
    ]);
    const fewer = textGroups(2);
    writeFileSync(join(fewer, '.check-tree-known-violations.json'), known);
    assert.deepEqual(run(fewer, ['src']), { status: 0, stdout: '', lines: [] });
    const more = textGroups(3);
    writeFileSync(join(more, '.check-tree-known-violations.json'), known);
    assertRun(run(more, ['src']), 1, [
      [
        /^src\/shared\/features\/t holds 3 /u,
        GROUPS_HEAD,
        /\(Env\.ts\) \(Keys\.ts\) \(Types\.ts\)/u,
        GROUPS_TAIL,
      ],
    ]);
  });

  it('reports an entry whose count is higher than the current one', () => {
    const root = textGroups(2);
    writeFileSync(
      join(root, '.check-tree-known-violations.json'),
      JSON.stringify([{ rule: 'shared-feature-groups', path: 'src/shared/features/t', count: 3 }]),
    );
    assertRun(run(root, ['src']), 1, [
      [
        KNOWN_FILE,
        /lists shared-feature-groups for src\/shared\/features\/t /u,
        /with a count of 3, which is now 2: /u,
        /lower it or run check-tree with --shrink-known-violations$/u,
      ],
    ]);
  });

  it('with --shrink-known-violations, drops fixed entries and lowers counts, adds none', () => {
    const root = textGroups(2);
    mkdirSync(join(root, 'src/features/empty'));
    writeFileSync(
      join(root, '.check-tree-known-violations.json'),
      JSON.stringify([
        { rule: 'empty-folder', path: 'src/features/gone' },
        { rule: 'shared-feature-groups', path: 'src/shared/features/t', count: 3 },
      ]),
    );
    assert.deepEqual(run(root, ['src', '--shrink-known-violations']), {
      status: 1,
      stdout: '',
      lines: ['src/features/empty is empty: delete it'],
    });
    assert.deepEqual(
      JSON.parse(readFileSync(join(root, '.check-tree-known-violations.json'), 'utf8')),
      [{ rule: 'shared-feature-groups', path: 'src/shared/features/t', count: 2 }],
    );
  });

  it('refuses --write-known-violations and --shrink-known-violations together', () => {
    const root = project(['src/app/App.tsx']);
    const both = run(root, ['src', '--write-known-violations', '--shrink-known-violations']);
    assertRun(both, 1, [
      [
        /^pass either --write-known-violations, which writes every current violation, /u,
        /or --shrink-known-violations, which only removes the fixed ones$/u,
      ],
    ]);
  });

  it('stops with a message when the known-violations file is not a list of rules and paths', () => {
    const root = project(['src/app/App.tsx']);
    writeFileSync(
      join(root, '.check-tree-known-violations.json'),
      JSON.stringify(['src/features/empty is empty: delete it']),
    );
    assertRun(run(root, ['src']), 1, [
      [
        KNOWN_FILE,
        /holds a JSON array of \{ "rule", "path", "count" \} objects, count being optional: /u,
        /run check-tree with --write-known-violations to write it in this format$/u,
      ],
    ]);
  });

  it('stops with a message when the folder has no dependency-cruiser config', () => {
    const root = project(['src/a.ts']);
    rmSync(join(root, '.dependency-cruiser.cjs'));
    assertRun(run(root, ['src']), 1, [
      [
        /^check-tree reads the dependency-cruiser config to resolve imports, /u,
        /and the current folder has none of \.dependency-cruiser\.js, /u,
        /\.dependency-cruiser\.cjs, \.dependency-cruiser\.mjs, \.dependency-cruiser\.json$/u,
      ],
    ]);
  });
});
