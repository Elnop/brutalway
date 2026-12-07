import { describe, expect, it } from 'vitest';
import { MAX_GITHUB_FILES } from 'brutal-graph/analyze';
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

    expect(state).toMatchObject({
      status: 'error',
      message: 'GitHub rate limit reached, try again later.',
      cliHint: false,
    });
  });

  it('surfaces too-many-files with the cli hint flag', async () => {
    const paths = Array.from({ length: MAX_GITHUB_FILES + 1 }, (_, index) => `f${index}.ts`);
    const state = await analyzeGithub(REF, {
      fetch: fakeGithub(paths, {}),
      onProgress: () => undefined,
    });

    expect(state).toMatchObject({
      status: 'error',
      message: 'This repository has too many files to analyze in the browser.',
      cliHint: true,
    });
  });

  it('surfaces a rate limit during the file download as an error', async () => {
    const api = fakeGithub(['a.ts'], {});
    const state = await analyzeGithub(REF, {
      fetch: (url) =>
        url.includes('raw.githubusercontent.com')
          ? Promise.resolve(
              new Response('', {
                status: 403,
                headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1' },
              }),
            )
          : api(url),
      onProgress: () => undefined,
    });

    expect(state).toMatchObject({ status: 'error', cliHint: false });
  });

  it('gives the cli hint when the tree is truncated', async () => {
    const state = await analyzeGithub(REF, {
      fetch: (url) =>
        url.includes('/git/trees/')
          ? Promise.resolve(json({ truncated: true, tree: [] }))
          : fakeGithub([], {})(url),
      onProgress: () => undefined,
    });

    expect(state).toMatchObject({ status: 'error', cliHint: true });
  });
});
