import { describe, expect, it } from 'vitest';
import type { GithubFetch, GithubRepoRef } from 'brutal-graph/analyze';
import { analyzeGithub } from '@/features/graph/lib/analyzeGithub.ts';

const REF: GithubRepoRef = { owner: 'o', repo: 'r', ref: null, subdir: null };

function json(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), init);
}

function fakeGithub(treePaths: string[], files: Record<string, string>): GithubFetch {
  return (url) => {
    if (url.endsWith('/repos/o/r')) return Promise.resolve(json({ default_branch: 'main' }));
    if (url.includes('/commits/')) return Promise.resolve(json({ sha: 'abc123' }));
    if (url.includes('/git/trees/')) {
      return Promise.resolve(
        json({ truncated: false, tree: treePaths.map((path) => ({ path, type: 'blob' })) }),
      );
    }
    const path = url.split('/abc123/')[1] ?? '';
    return Promise.resolve(
      new Response(files[path] ?? '', { status: files[path] === undefined ? 404 : 200 }),
    );
  };
}

function failingGithub(response: Response): GithubFetch {
  return () => Promise.resolve(response);
}

describe('analyzeGithub', () => {
  it('returns ready with a graph', async () => {
    const progress: number[] = [];
    const state = await analyzeGithub(REF, {
      fetch: fakeGithub(['a.ts', 'b.ts'], { 'a.ts': "import './b.ts';", 'b.ts': 'export {};' }),
      onProgress: (done) => progress.push(done),
    });

    if (state.status !== 'ready') throw new Error(`unexpected status ${state.status}`);
    expect(state.graph.files).toHaveLength(2);
    expect(state.graph.edges).toHaveLength(1);
    expect(state.graph.repo).toStrictEqual({
      label: 'o/r',
      url: 'https://github.com/o/r',
      commit: 'abc123',
    });
    expect(state.warning).toBeNull();
    expect(progress).toStrictEqual([2]);
  });

  it('surfaces rate-limited as an error state', async () => {
    const state = await analyzeGithub(REF, {
      fetch: failingGithub(new Response('', { status: 429 })),
      onProgress: () => undefined,
    });

    expect(state).toMatchObject({ status: 'error', cliHint: false });
  });

  it('surfaces too-many-files with the cli hint flag', async () => {
    const paths = Array.from({ length: 5001 }, (_, index) => `f${index}.ts`);
    const state = await analyzeGithub(REF, {
      fetch: fakeGithub(paths, {}),
      onProgress: () => undefined,
    });

    expect(state).toMatchObject({ status: 'error', cliHint: true });
  });
});
