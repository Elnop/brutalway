import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { GithubSide } from '#src/features/github-source/GithubSourceTypes.ts';
import { githubLoaders } from '#src/features/github-source/lib/githubLoaders.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { fakeGithubFetch } from '#test/support/lib/fakeGithubFetch.ts';

const API = 'https://api.github.com/repos/o/r';
const RAW = 'https://raw.githubusercontent.com/o/r';

function treeOf(paths: string[]) {
  return { truncated: false, tree: paths.map((path) => ({ path, type: 'blob' })) };
}

const ROUTES = {
  [API]: { body: { default_branch: 'main' } },
  [`${API}/commits/main`]: { body: { sha: 'head1' } },
  [`${API}/commits/head1`]: { body: { sha: 'head1', parents: [{ sha: 'base1' }] } },
  [`${API}/compare/base1...head1`]: {
    body: {
      merge_base_commit: { sha: 'base1' },
      files: [{ filename: 'src/new.ts', status: 'added', changes: 1 }],
    },
  },
  [`${API}/commits/base1`]: { body: { sha: 'base1' } },
  [`${API}/git/trees/base1?recursive=1`]: { body: treeOf(['src/a.ts']) },
  [`${API}/git/trees/head1?recursive=1`]: { body: treeOf(['src/a.ts', 'src/new.ts']) },
  [`${RAW}/base1/src/a.ts`]: { body: 'export const a = 1;' },
  [`${RAW}/head1/src/new.ts`]: { body: "import './a.ts';" },
  [`${API}/pulls/9`]: { body: { base: { sha: 'base1' }, head: { sha: 'head1' } } },
  [`${API}/commits?per_page=100`]: {
    body: [
      {
        sha: 'head1',
        parents: [{ sha: 'base1' }],
        commit: { message: 'm', committer: { date: 'd' } },
      },
    ],
  },
};

async function analyzed(side: GithubSide) {
  const paths = side.fs.paths.filter((path) => path.endsWith('.ts'));
  const edges: Array<[string, string]> = paths.includes('src/new.ts')
    ? [['src/new.ts', 'src/a.ts']]
    : [];
  return cyclicGraph(paths, edges);
}

function loaders() {
  const fake = fakeGithubFetch(ROUTES);
  return {
    fake,
    ...githubLoaders({ owner: 'o', repo: 'r' }, { fetch: fake.fetch, analyze: analyzed }),
  };
}

describe('githubLoaders', () => {
  it('loads a pull request as a comparison with its diff', async () => {
    const { loadComparison } = loaders();
    const comparison = await loadComparison({ kind: 'pr', number: 9 });
    assert.deepEqual(comparison.diff.files.added, ['src/new.ts']);
    assert.deepEqual(comparison.diff.edges.added, [
      { from: 'src/new.ts', to: 'src/a.ts', kind: 'static' },
    ]);
    assert.equal(comparison.truncated, false);
    assert.equal(comparison.head.files.length, 2);
  });

  it('loads a commit against its parent and the default source as the last commit', async () => {
    const { loadComparison } = loaders();
    const commit = await loadComparison({ kind: 'commit', sha: 'head1' });
    const last = await loadComparison({ kind: 'default' });
    assert.deepEqual(commit.diff.files.added, ['src/new.ts']);
    assert.deepEqual(last.diff.files.added, ['src/new.ts']);
  });

  it('loads two refs', async () => {
    const { loadComparison } = loaders();
    const comparison = await loadComparison({ kind: 'commits', base: 'base1', head: 'head1' });
    assert.deepEqual(comparison.diff.files.added, ['src/new.ts']);
  });

  it('rejects with the message of the error, and for a working tree it cannot read', async () => {
    const { loadComparison } = loaders();
    await assert.rejects(
      loadComparison({ kind: 'pr', number: 404 }),
      /introuvable|Dépôt, branche/u,
    );
    await assert.rejects(loadComparison({ kind: 'worktree', base: 'main' }), /arbre de travail/u);
  });

  it('lists the commits from the tip or from a ref, and rejects on an error', async () => {
    const { listCommits } = loaders();
    const commits = await listCommits();
    assert.deepEqual(commits, [{ sha: 'head1', parent: 'base1', subject: 'm', date: 'd' }]);
    await assert.rejects(listCommits('nowhere'));
  });

  it('reads a source at the commit of a side it loaded', async () => {
    const { loadComparison, readSource } = loaders();
    assert.equal(await readSource('head1', 'src/new.ts'), null);
    await loadComparison({ kind: 'pr', number: 9 });
    assert.equal(await readSource('head1', 'src/new.ts'), "import './a.ts';");
    assert.equal(await readSource('base1', 'src/a.ts'), 'export const a = 1;');
    assert.equal(await readSource('head1', 'src/missing.ts'), null);
    assert.equal(await readSource('other', 'src/a.ts'), null);
  });

  it('hands the abort signal to every request of a comparison', async () => {
    const { fake, loadComparison } = loaders();
    const controller = new AbortController();
    await loadComparison({ kind: 'pr', number: 9 }, { signal: controller.signal });
    assert.ok(fake.signals.length > 0);
    assert.ok(fake.signals.every((signal) => signal === controller.signal));
  });
});
