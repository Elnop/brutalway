import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';

const CLI = join(import.meta.dirname, 'checkDocLength.ts');
const GUIDE = [
  '# Guide',
  '',
  'Read [usage](#usage).',
  '',
  '## Setup',
  '',
  'Install it.',
  '',
  '### Notes',
  '',
  'First notes.',
  '',
  '## Usage',
  '',
  'Run it.',
  '',
].join('\n');

function assertTooLong(stderr: string, expected: [string, number, number][]): void {
  const found = stderr.split('\n');
  assert.equal(found.pop(), '');
  assert.equal(found.length, expected.length);
  for (const [index, [path, lines, max]] of expected.entries()) {
    const start = `${path} has ${lines} lines, more than ${max}: run check-doc-length split`;
    assert.ok(found[index]?.startsWith(`${start} ${path} to see how it would be split along`));
    assert.ok(found[index]?.endsWith(' its headings, then add --write.'));
  }
}

function assertNothingWritten(stdout: string, listing: string[], path: string): void {
  const found = stdout.split('\n');
  const note = found.splice(listing.length);
  assert.deepEqual(found, listing);
  assert.equal(note[0], '');
  assert.match(note[1] ?? '', /^Nothing written\. Run it again with --write to replace /u);
  assert.ok(note[1]?.endsWith(` ${path} with these files.`));
  assert.deepEqual(note.slice(2), ['']);
}

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'check-doc-length-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

function run(
  cwd: string,
  args: string[] = [],
): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8' });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

describe('check-doc-length', () => {
  it('passes when every Markdown file is under the limit', () => {
    const root = project({ 'README.md': 'line\n'.repeat(300), 'docs/a.md': 'short\n' });
    assert.deepEqual(run(root), { status: 0, stdout: '', stderr: '' });
  });

  it('fails on each file above the limit, outside the ignored folders', () => {
    const root = project({
      'README.md': 'line\n'.repeat(301),
      'docs/b.md': 'line\n'.repeat(302),
      'CHANGELOG.md': 'line\n'.repeat(400),
      'node_modules/x/README.md': 'line\n'.repeat(400),
      'dist/x.md': 'line\n'.repeat(400),
    });
    const result = run(root);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assertTooLong(result.stderr, [
      ['README.md', 301, 300],
      ['docs/b.md', 302, 300],
    ]);
  });

  it('skips the files ignored by git, and keeps the tracked ones', () => {
    const root = project({
      '.gitignore': 'tmp/\nkept.md\n',
      'tmp/note.md': 'line\n'.repeat(400),
      'kept.md': 'line\n'.repeat(400),
    });
    spawnSync('git', ['init', '-q'], { cwd: root });
    spawnSync('git', ['add', '-f', 'kept.md'], { cwd: root });
    const result = run(root);
    assert.equal(result.status, 1);
    assertTooLong(result.stderr, [['kept.md', 400, 300]]);
  });

  it('reads the docLength settings of package.json, and a flag overrides them', () => {
    const root = project({
      'package.json': JSON.stringify({ docLength: { maxLines: 2, ignore: ['skipped/**'] } }),
      'a.md': 'line\n'.repeat(3),
      'skipped/b.md': 'line\n'.repeat(3),
    });
    const result = run(root);
    assert.equal(result.status, 1);
    assertTooLong(result.stderr, [['a.md', 3, 2]]);
    assert.deepEqual(run(root, ['--max-lines', '3']), { status: 0, stdout: '', stderr: '' });
  });

  it('prints the files of a split without writing them', () => {
    const root = project({ 'docs/guide.md': GUIDE });
    const result = run(root, ['split', 'docs/guide.md']);
    assert.equal(result.status, 0);
    assert.equal(result.stderr, '');
    assertNothingWritten(
      result.stdout,
      [
        'docs/guide/README.md (6 lines)',
        'docs/guide/setup.md (7 lines)',
        'docs/guide/usage.md (3 lines)',
      ],
      'docs/guide.md',
    );
    assert.equal(readFileSync(join(root, 'docs/guide.md'), 'utf8'), GUIDE);
    assert.equal(existsSync(join(root, 'docs/guide')), false);
  });

  it('writes the split with --write, removes the doc and rewrites the links into it', () => {
    const root = project({
      'docs/guide.md': GUIDE,
      'README.md': 'See [usage](docs/guide.md#usage).\n',
    });
    assert.deepEqual(run(root, ['split', 'docs/guide.md', '--write']), {
      status: 0,
      stdout: [
        'docs/guide/README.md (6 lines)',
        'docs/guide/setup.md (7 lines)',
        'docs/guide/usage.md (3 lines)',
        'README.md (1 lines)',
        '',
      ].join('\n'),
      stderr: '',
    });
    assert.equal(existsSync(join(root, 'docs/guide.md')), false);
    assert.equal(
      readFileSync(join(root, 'docs/guide/README.md'), 'utf8'),
      '# Guide\n\nRead [usage](usage.md).\n\n- [Setup](setup.md)\n- [Usage](usage.md)\n',
    );
    assert.equal(
      readFileSync(join(root, 'docs/guide/setup.md'), 'utf8'),
      '# Setup\n\nInstall it.\n\n## Notes\n\nFirst notes.\n',
    );
    assert.equal(
      readFileSync(join(root, 'README.md'), 'utf8'),
      'See [usage](docs/guide/usage.md).\n',
    );
  });

  it('applies --file-depth, --order-prefix and --index-name to the split', () => {
    const root = project({ 'guide.md': GUIDE });
    const result = run(root, [
      'split',
      'guide.md',
      '--file-depth',
      '3',
      '--order-prefix',
      '--index-name',
      'index.md',
    ]);
    assert.equal(result.status, 0);
    assert.equal(result.stderr, '');
    assertNothingWritten(
      result.stdout,
      [
        'guide/index.md (6 lines)',
        'guide/01-setup/index.md (5 lines)',
        'guide/01-setup/01-notes.md (3 lines)',
        'guide/02-usage.md (3 lines)',
      ],
      'guide.md',
    );
  });

  it('fails on a split of a file that is not a Markdown file of the project', () => {
    const result = run(project({ 'a.md': '# A\n' }), ['split', 'missing.md']);
    assert.equal(result.status, 1);
    assert.match(
      result.stderr,
      /Error: missing\.md is not one of the Markdown files of this project/u,
    );
  });
});
