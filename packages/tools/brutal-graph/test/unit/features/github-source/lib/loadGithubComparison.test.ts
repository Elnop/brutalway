import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadGithubComparison } from '#src/features/github-source/lib/loadGithubComparison.ts';
import { fakeGithubFetch } from '#test/support/lib/fakeGithubFetch.ts';

const API = 'https://api.github.com/repos/o/r';
const RAW = 'https://raw.githubusercontent.com/o/r';
const BASE_TREE = ['src/a.ts', 'src/old.ts', 'src/gone.ts', 'README.md', 'package.json'];
const HEAD_TREE = ['src/a.ts', 'src/renamed.ts', 'src/new.ts', 'README.md', 'package.json'];

function treeOf(paths: string[]) {
  return { truncated: false, tree: paths.map((path) => ({ path, type: 'blob' })) };
}

function routes(mergeBase = 'merge1') {
  return {
    [`${API}/compare/base1...head1`]: {
      body: {
        merge_base_commit: { sha: mergeBase },
        files: [
          {
            filename: 'src/renamed.ts',
            previous_filename: 'src/old.ts',
            status: 'renamed',
            changes: 0,
          },
          { filename: 'src/new.ts', status: 'added', changes: 3 },
          { filename: 'src/gone.ts', status: 'removed', changes: 1 },
          { filename: 'README.md', status: 'modified', changes: 1 },
        ],
      },
    },
    [`${API}/commits/${mergeBase}`]: { body: { sha: mergeBase } },
    [`${API}/git/trees/${mergeBase}?recursive=1`]: { body: treeOf(BASE_TREE) },
    [`${API}/git/trees/head1?recursive=1`]: { body: treeOf(HEAD_TREE) },
    [`${RAW}/${mergeBase}/src/a.ts`]: { body: 'export const a = 1;' },
    [`${RAW}/${mergeBase}/src/old.ts`]: { body: 'export const old = 1;' },
    [`${RAW}/${mergeBase}/src/gone.ts`]: { body: 'export const gone = 1;' },
    [`${RAW}/${mergeBase}/package.json`]: { body: '{}' },
    [`${RAW}/head1/src/new.ts`]: { body: "import './a.ts';" },
  };
}

describe('loadGithubComparison', () => {
  it('loads a pull request and downloads only the changed files of the head', async () => {
    const fake = fakeGithubFetch({
      ...routes(),
      [`${API}/pulls/7`]: { body: { base: { sha: 'base1' }, head: { sha: 'head1' } } },
    });
    const phases: string[] = [];
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', pull: 7 },
      { fetch: fake.fetch, onProgress: (_done, _total, phase) => phases.push(phase ?? '') },
    );
    assert.ok('base' in result);
    assert.deepEqual(phases, ['base', 'head']);
    assert.equal(result.base.commit, 'merge1');
    assert.equal(result.requestedBase, 'base1');
    assert.equal(result.mergeBase, 'merge1');
    assert.equal(result.truncated, false);
    assert.equal(result.head.commit, 'head1');
    assert.equal(result.head.url, 'https://github.com/o/r');
    assert.deepEqual(result.renames, [{ from: 'src/old.ts', to: 'src/renamed.ts' }]);
    assert.deepEqual(result.head.fs.paths.toSorted(), [
      'package.json',
      'src/a.ts',
      'src/new.ts',
      'src/renamed.ts',
    ]);
    assert.equal(await result.head.fs.read('src/a.ts'), 'export const a = 1;');
    assert.equal(await result.head.fs.read('src/renamed.ts'), 'export const old = 1;');
    assert.equal(await result.head.fs.read('src/new.ts'), "import './a.ts';");
    const headDownloads = fake.calls.filter((call) => call.startsWith(`${RAW}/head1/`));
    assert.deepEqual(headDownloads, [`${RAW}/head1/src/new.ts`]);
  });

  it('compares two ahead commits exactly, reusing the base for unchanged files', async () => {
    const fake = fakeGithubFetch({
      ...routes('base1'),
      [`${API}/commits/b`]: { body: { sha: 'base1' } },
      [`${API}/commits/h`]: { body: { sha: 'head1' } },
    });
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', base: 'b', head: 'h' },
      { fetch: fake.fetch },
    );
    assert.ok('base' in result);
    assert.equal(result.base.commit, 'base1');
    assert.equal(result.requestedBase, 'base1');
    assert.equal(result.mergeBase, 'base1');
    assert.equal(result.truncated, false);
    assert.deepEqual(result.renames, [{ from: 'src/old.ts', to: 'src/renamed.ts' }]);
    const headDownloads = fake.calls.filter((call) => call.startsWith(`${RAW}/head1/`));
    assert.deepEqual(headDownloads, [`${RAW}/head1/src/new.ts`]);
  });

  it('compares diverged commits from the requested base, head downloaded whole', async () => {
    const fake = fakeGithubFetch({
      ...routes('merge1'),
      [`${API}/commits/b`]: { body: { sha: 'base1' } },
      [`${API}/commits/h`]: { body: { sha: 'head1' } },
      [`${API}/commits/base1`]: { body: { sha: 'base1' } },
      [`${API}/git/trees/base1?recursive=1`]: { body: treeOf(BASE_TREE) },
      [`${RAW}/base1/src/a.ts`]: { body: 'export const a = 0;' },
      [`${RAW}/base1/src/old.ts`]: { body: 'export const old = 1;' },
      [`${RAW}/base1/src/gone.ts`]: { body: 'export const gone = 1;' },
      [`${RAW}/base1/package.json`]: { body: '{}' },
      [`${RAW}/head1/src/a.ts`]: { body: 'export const a = 1;' },
      [`${RAW}/head1/src/renamed.ts`]: { body: 'export const old = 1;' },
      [`${RAW}/head1/package.json`]: { body: '{}' },
    });
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', base: 'b', head: 'h' },
      { fetch: fake.fetch },
    );
    assert.ok('base' in result);
    assert.equal(result.base.commit, 'base1');
    assert.equal(result.requestedBase, 'base1');
    assert.equal(result.mergeBase, 'merge1');
    assert.deepEqual(result.renames, []);
    assert.deepEqual(result.changed, ['src/a.ts']);
    assert.equal(result.truncated, false);
    assert.equal(await result.head.fs.read('src/a.ts'), 'export const a = 1;');
    assert.equal(fake.calls.filter((call) => call.startsWith(`${RAW}/head1/`)).length, 4);
  });

  it('loads a commit against its parent', async () => {
    const fake = fakeGithubFetch({
      ...routes('base1'),
      [`${API}/commits/c`]: { body: { sha: 'head1', parents: [{ sha: 'base1' }] } },
    });
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', commit: 'c' },
      { fetch: fake.fetch },
    );
    assert.ok('base' in result);
    assert.equal(result.base.commit, 'base1');
  });

  it('reports a commit without parent', async () => {
    const fake = fakeGithubFetch({ [`${API}/commits/c`]: { body: { sha: 'head1', parents: [] } } });
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', commit: 'c' },
      { fetch: fake.fetch },
    );
    assert.ok('error' in result);
    assert.equal(result.error.code, 'not-found');
  });

  it('reports a missing pull request', async () => {
    const fake = fakeGithubFetch({});
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', pull: 9 },
      { fetch: fake.fetch },
    );
    assert.ok('error' in result);
    assert.equal(result.error.code, 'not-found');
  });

  it('downloads the whole head when the compare answer may be cut', async () => {
    const files = Array.from({ length: 300 }, (_unused, index) => ({
      filename: `x${index}.ts`,
      status: 'added',
      changes: 1,
    }));
    const fake = fakeGithubFetch({
      ...routes(),
      [`${API}/pulls/7`]: { body: { base: { sha: 'base1' }, head: { sha: 'head1' } } },
      [`${API}/compare/base1...head1`]: { body: { merge_base_commit: { sha: 'merge1' }, files } },
      [`${RAW}/head1/src/a.ts`]: { body: 'export const a = 2;' },
      [`${RAW}/head1/src/renamed.ts`]: { body: 'r' },
      [`${RAW}/head1/package.json`]: { body: '{}' },
    });
    const result = await loadGithubComparison(
      { owner: 'o', repo: 'r', pull: 7 },
      { fetch: fake.fetch },
    );
    assert.ok('base' in result);
    assert.equal(result.truncated, true);
    assert.equal(await result.head.fs.read('src/a.ts'), 'export const a = 2;');
    assert.deepEqual(result.renames, []);
  });
});
