import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

function run(cwd: string): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [CLI], { cwd, encoding: 'utf8' });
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

  it('fails outside a git repository', () => {
    const root = mkdtempSync(join(tmpdir(), 'check-repo-'));
    roots.push(root);
    const result = run(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^check-repo: this folder is not a git repository/u);
  });
});
