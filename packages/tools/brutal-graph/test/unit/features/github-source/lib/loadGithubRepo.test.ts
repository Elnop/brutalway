import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadGithubRepo } from '#src/features/github-source/lib/loadGithubRepo.ts';
import { fakeGithubFetch } from '#test/support/lib/fakeGithubFetch.ts';

const API = 'https://api.github.com/repos/o/r';
const RAW = 'https://raw.githubusercontent.com/o/r/abc';
const repository = { owner: 'o', repo: 'r', ref: null, subdir: null };

function treeOf(paths: string[], truncated = false) {
  return { truncated, tree: paths.map((path) => ({ path, type: 'blob' })) };
}

describe('loadGithubRepo', () => {
  it('fetches default branch, tree and raw files', async () => {
    const fake = fakeGithubFetch({
      [API]: { body: { default_branch: 'main' } },
      [`${API}/commits/main`]: { body: { sha: 'abc' } },
      [`${API}/git/trees/abc?recursive=1`]: {
        body: treeOf([
          'src/a.ts',
          'src/b.css',
          'README.md',
          'package.json',
          'tsconfig.app.json',
          'node_modules/x/package.json',
          'node_modules/x/i.js',
          'dist/out.js',
        ]),
      },
      [`${RAW}/src/a.ts`]: { body: 'export const a = 1;' },
      [`${RAW}/src/b.css`]: { body: 'a{}' },
      [`${RAW}/package.json`]: { body: '{}' },
      [`${RAW}/tsconfig.app.json`]: { body: '{}' },
    });
    const progress: number[] = [];
    const result = await loadGithubRepo(repository, {
      fetch: fake.fetch,
      onProgress: (done) => progress.push(done),
    });
    assert.ok('fs' in result);
    assert.equal(result.commit, 'abc');
    assert.equal(result.url, 'https://github.com/o/r');
    assert.deepEqual(result.fs.paths.toSorted(), [
      'package.json',
      'src/a.ts',
      'src/b.css',
      'tsconfig.app.json',
    ]);
    assert.equal(await result.fs.read('src/a.ts'), 'export const a = 1;');
    assert.equal(fake.calls.filter((call) => call.startsWith('https://api.github.com')).length, 3);
    assert.equal(fake.calls.length, 7);
    assert.deepEqual(progress, [4]);
  });

  it('skips the default branch call when a ref is given and filters on the subdir', async () => {
    const fake = fakeGithubFetch({
      [`${API}/commits/dev`]: { body: { sha: 'abc' } },
      [`${API}/git/trees/abc?recursive=1`]: {
        body: treeOf(['a/x.ts', 'b/y.ts', 'b/package.json']),
      },
      [`${RAW}/b/y.ts`]: { body: 'y' },
      [`${RAW}/b/package.json`]: { body: '{}' },
    });
    const result = await loadGithubRepo(
      { ...repository, ref: 'dev', subdir: 'b' },
      { fetch: fake.fetch, concurrency: 1 },
    );
    assert.ok('fs' in result);
    assert.deepEqual(result.fs.paths.toSorted(), ['b/package.json', 'b/y.ts']);
    assert.equal(fake.calls.filter((call) => call.startsWith('https://api.github.com')).length, 2);
  });

  it('encodes owner, repo, ref and every raw path segment', async () => {
    const api = 'https://api.github.com/repos/o%23w/r%3Fp';
    const fake = fakeGithubFetch({
      [`${api}/commits/feat%2Fx%231`]: { body: { sha: 'abc' } },
      [`${api}/git/trees/abc?recursive=1`]: { body: treeOf(['s#1/a?b%c.ts']) },
      ['https://raw.githubusercontent.com/o%23w/r%3Fp/abc/s%231/a%3Fb%25c.ts']: {
        body: 'export {};',
      },
    });
    const result = await loadGithubRepo(
      { owner: 'o#w', repo: 'r?p', ref: 'feat/x#1', subdir: null },
      { fetch: fake.fetch },
    );
    assert.ok('fs' in result, JSON.stringify(fake.calls));
    assert.equal(await result.fs.read('s#1/a?b%c.ts'), 'export {};');
  });

  it('refuses a truncated tree', async () => {
    const fake = fakeGithubFetch({
      [`${API}/commits/main`]: { body: { sha: 'abc' } },
      [`${API}/git/trees/abc?recursive=1`]: { body: treeOf(['a.ts'], true) },
    });
    const result = await loadGithubRepo({ ...repository, ref: 'main' }, { fetch: fake.fetch });
    assert.ok('error' in result);
    assert.equal(result.error.code, 'truncated');
  });

  it('refuses above MAX_GITHUB_FILES', async () => {
    const paths = Array.from({ length: 5001 }, (_, index) => `src/f${index}.ts`);
    const fake = fakeGithubFetch({
      [`${API}/commits/main`]: { body: { sha: 'abc' } },
      [`${API}/git/trees/abc?recursive=1`]: { body: treeOf(paths) },
    });
    const result = await loadGithubRepo({ ...repository, ref: 'main' }, { fetch: fake.fetch });
    assert.ok('error' in result);
    assert.equal(result.error.code, 'too-many-files');
    assert.match(result.error.message, /5001/u);
    assert.match(result.error.message, /npx brutal-graph/u);
    assert.equal(fake.calls.length, 2);
  });

  it('maps 404 and rate limit', async () => {
    const missing = fakeGithubFetch({});
    const notFound = await loadGithubRepo(repository, { fetch: missing.fetch });
    assert.ok('error' in notFound);
    assert.equal(notFound.error.code, 'not-found');

    const limited = fakeGithubFetch({
      [API]: {
        status: 403,
        headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' },
        body: {},
      },
    });
    const rateLimited = await loadGithubRepo(repository, { fetch: limited.fetch });
    assert.ok('error' in rateLimited);
    assert.equal(rateLimited.error.code, 'rate-limited');
    assert.match(rateLimited.error.message, /2027-01-15T08:00:00\.000Z/u);
  });

  it('reports a network failure', async () => {
    const failing = (() => Promise.reject(new TypeError('offline'))) as typeof fetch;
    const result = await loadGithubRepo(repository, { fetch: failing });
    assert.ok('error' in result);
    assert.equal(result.error.code, 'network');
  });

  it('maps a 404 on a raw file', async () => {
    const fake = fakeGithubFetch({
      [`${API}/commits/main`]: { body: { sha: 'abc' } },
      [`${API}/git/trees/abc?recursive=1`]: { body: treeOf(['a.ts']) },
    });
    const result = await loadGithubRepo({ ...repository, ref: 'main' }, { fetch: fake.fetch });
    assert.ok('error' in result);
    assert.equal(result.error.code, 'not-found');
  });

  it('keeps manifests of ancestor folders when targeting a subdir', async () => {
    const fake = fakeGithubFetch({
      [`${API}/commits/main`]: { body: { sha: 'abc' } },
      [`${API}/git/trees/abc?recursive=1`]: {
        body: treeOf([
          'package.json',
          'tsconfig.base.json',
          'other/package.json',
          'other/x.ts',
          'packages/package.json',
          'packages/a/package.json',
          'packages/a/tsconfig.json',
          'packages/a/src/i.ts',
          'packages/ab/y.ts',
          'root.ts',
        ]),
      },
      [`${RAW}/package.json`]: { body: '{}' },
      [`${RAW}/tsconfig.base.json`]: { body: '{}' },
      [`${RAW}/packages/package.json`]: { body: '{}' },
      [`${RAW}/packages/a/package.json`]: { body: '{}' },
      [`${RAW}/packages/a/tsconfig.json`]: { body: '{}' },
      [`${RAW}/packages/a/src/i.ts`]: { body: 'i' },
    });
    const result = await loadGithubRepo(
      { ...repository, ref: 'main', subdir: 'packages/a' },
      { fetch: fake.fetch },
    );
    assert.ok('fs' in result);
    assert.deepEqual(result.fs.paths.toSorted(), [
      'package.json',
      'packages/a/package.json',
      'packages/a/src/i.ts',
      'packages/a/tsconfig.json',
      'packages/package.json',
      'tsconfig.base.json',
    ]);
  });

  it('maps 429 without any header to rate-limited', async () => {
    const fake = fakeGithubFetch({ [API]: { status: 429, body: {} } });
    const result = await loadGithubRepo(repository, { fetch: fake.fetch });
    assert.ok('error' in result);
    assert.equal(result.error.code, 'rate-limited');
    assert.doesNotMatch(result.error.message, /inconnue/u);
  });

  it('maps 403 with retry-after to rate-limited', async () => {
    const fake = fakeGithubFetch({
      [API]: { status: 403, headers: { 'retry-after': '60' }, body: {} },
    });
    const result = await loadGithubRepo(repository, { fetch: fake.fetch });
    assert.ok('error' in result);
    assert.equal(result.error.code, 'rate-limited');
    assert.match(result.error.message, /60/u);
  });
});
