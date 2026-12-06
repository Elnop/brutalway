import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, describe, it } from 'node:test';

const CLI = fileURLToPath(import.meta.resolve('#src/checkRepo.ts'));
const roots: string[] = [];

after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

function manifest(range: string): string {
  return JSON.stringify({ dependencies: { a: range } });
}

function project(files: Record<string, string>, tracked: string[] = Object.keys(files)): string {
  const root = mkdtempSync(join(tmpdir(), 'check-repo-'));
  roots.push(root);
  spawnSync('git', ['init', '-q'], { cwd: root });
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  if (tracked.length > 0) spawnSync('git', ['add', ...tracked], { cwd: root });
  return root;
}

function run(
  cwd: string,
  ...flags: string[]
): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [CLI, ...flags], { cwd, encoding: 'utf8' });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

describe('check-repo', () => {
  it('fails on a tracked package.json with a range', () => {
    const result = run(project({ 'package.json': manifest('^1.0.0') }));
    assert.equal(result.status, 1);
    assert.equal(
      result.stderr,
      'package.json pins a to "^1.0.0": use an exact version like 1.2.3\n',
    );
  });

  it('passes silently on exact versions', () => {
    const result = run(project({ 'package.json': manifest('1.0.0') }));
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
  });

  it('checks a nested package.json', () => {
    const result = run(
      project({ 'package.json': manifest('1.0.0'), 'packages/a/package.json': manifest('^1.0.0') }),
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^packages\/a\/package\.json pins a /u);
  });

  it('checks an untracked package.json that is not ignored', () => {
    const result = run(project({ 'package.json': manifest('^1.0.0') }, []));
    assert.equal(result.status, 1);
  });

  it('skips an ignored package.json', () => {
    const result = run(
      project({ '.gitignore': 'vendor\n', 'vendor/package.json': manifest('^1.0.0') }, [
        '.gitignore',
      ]),
    );
    assert.equal(result.status, 0);
  });

  it('enforces allowedSubfolders', () => {
    const settings = JSON.stringify({
      'check-repo': { allowedSubfolders: { 'third-party': ['shadcn'] } },
    });
    const failing = run(project({ 'package.json': settings, 'third-party/foo/a.ts': '' }));
    assert.equal(failing.status, 1);
    assert.match(failing.stderr, /^third-party\/foo is not an allowed subfolder of third-party\//u);
    const passing = run(project({ 'package.json': settings, 'third-party/shadcn/a.ts': '' }));
    assert.equal(passing.status, 0);
    assert.equal(passing.stderr, '');
  });

  it('ignores a tracked file deleted from the worktree', () => {
    const root = project({ 'packages/a/package.json': manifest('^1.0.0') });
    spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'init'], {
      cwd: root,
    });
    rmSync(join(root, 'packages/a/package.json'));
    const result = run(root);
    assert.equal(result.status, 0);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout, '');
  });

  it('names a root package.json that is not valid JSON', () => {
    const result = run(project({ 'package.json': '{' }));
    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'package.json is not valid JSON\n');
  });

  describe('outside a git repository', () => {
    function plainFolder(files: Record<string, string>): string {
      const root = mkdtempSync(join(tmpdir(), 'check-repo-'));
      roots.push(root);
      for (const [file, content] of Object.entries(files)) {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), content);
      }
      return root;
    }

    it('reports an unpinned package.json', () => {
      const result = run(plainFolder({ 'package.json': manifest('^1.0.0') }));
      assert.equal(result.status, 1);
      assert.match(result.stderr, /\^1\.0\.0/u);
    });

    it('passes a pinned package.json and skips node_modules', () => {
      const result = run(
        plainFolder({
          'package.json': manifest('1.0.0'),
          'node_modules/dep/package.json': manifest('^1.0.0'),
        }),
      );
      assert.equal(result.status, 0);
      assert.equal(result.stderr, '');
    });
  });

  describe('known violations', () => {
    const KNOWN = '.check-repo-known-violations.json';

    function twoRanges(): string {
      return JSON.stringify({ dependencies: { a: '^1.0.0', b: '^1.0.0' } });
    }

    function setManifest(root: string, dependencies: Record<string, string>): void {
      writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies }));
    }

    it('records, tolerates, reports growth, then shrinks', () => {
      const root = project({ 'package.json': twoRanges() });
      const written = run(root, '--write-known-violations');
      assert.equal(written.status, 0);
      assert.equal(written.stdout, '');
      assert.equal(written.stderr, '');
      const entry = { rule: 'exact-version', path: 'package.json', count: 2 };
      assert.equal(
        readFileSync(join(root, KNOWN), 'utf8'),
        `${JSON.stringify([entry], undefined, 2)}\n`,
      );
      assert.equal(run(root).status, 0);

      setManifest(root, { a: '^1.0.0', b: '^1.0.0', c: '^1.0.0' });
      const grown = run(root);
      assert.equal(grown.status, 1);
      assert.equal(grown.stderr.trim().split('\n').length, 3);

      setManifest(root, { a: '1.0.0', b: '^1.0.0' });
      const stale = run(root);
      assert.equal(stale.status, 1);
      const subject = `${KNOWN} lists exact-version for package.json`;
      const detail = 'with a count of 2, which is now 1: lower it or run';
      const hint = 'check-repo with --shrink-known-violations';
      assert.equal(stale.stderr, `${subject} ${detail} ${hint}\n`);
      assert.equal(run(root, '--shrink-known-violations').status, 0);
      assert.match(readFileSync(join(root, KNOWN), 'utf8'), /"count": 1/u);

      setManifest(root, { a: '1.0.0', b: '1.0.0' });
      assert.equal(run(root, '--shrink-known-violations').status, 0);
      assert.equal(readFileSync(join(root, KNOWN), 'utf8'), '[]\n');
    });

    it('records a foreign subfolder by its folder', () => {
      const settings = JSON.stringify({
        'check-repo': { allowedSubfolders: { 'third-party': ['shadcn'] } },
      });
      const root = project({ 'package.json': settings, 'third-party/foo/a.ts': '' });
      run(root, '--write-known-violations');
      assert.deepEqual(JSON.parse(readFileSync(join(root, KNOWN), 'utf8')), [
        { rule: 'not-an-allowed-subfolder', path: 'third-party/foo' },
      ]);
      assert.equal(run(root).status, 0);
      rmSync(join(root, 'third-party/foo'), { recursive: true });
      const stale = run(root);
      assert.equal(stale.status, 1);
      assert.match(
        stale.stderr,
        /lists not-an-allowed-subfolder for third-party\/foo, which no longer happens/u,
      );
    });

    it('rejects an invalid known violations file without a stack trace', () => {
      const root = project({ 'package.json': manifest('1.0.0'), [KNOWN]: '{}' });
      const result = run(root);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /^\.check-repo-known-violations\.json holds a JSON array/u);
      assert.doesNotMatch(result.stderr, /\n\s+at /u);
    });

    it('rejects both flags together', () => {
      const result = run(
        project({ 'package.json': manifest('1.0.0') }),
        '--write-known-violations',
        '--shrink-known-violations',
      );
      assert.equal(result.status, 1);
      assert.match(result.stderr, /^pass either --write-known-violations/u);
    });
  });
});
