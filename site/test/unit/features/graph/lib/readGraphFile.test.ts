import { describe, expect, it } from 'vitest';
import type { Graph } from 'brutal-graph/analyze';
import { readGraphFile } from '@/features/graph/lib/readGraphFile.ts';

function graphJson(overrides: Partial<Graph>): string {
  const graph: Graph = {
    formatVersion: '1.0',
    tool: { name: 'brutal-graph', version: '0.1.0' },
    createdAt: '2026-01-01T00:00:00.000Z',
    repo: { label: 'demo', url: null, commit: null },
    projects: [],
    files: [{ path: 'src/a.ts', role: 'module', lang: 'ts', size: 3, content: 'abc' }],
    edges: [],
    externals: [],
    unresolved: 0,
    unresolvedImports: [],
    ...overrides,
  };
  return JSON.stringify(graph);
}

describe('readGraphFile', () => {
  it('refuses a newer major', () => {
    const state = readGraphFile(graphJson({ formatVersion: '2.0' }));
    expect(state.status).toBe('error');
  });

  it('refuses text that is not json', () => {
    expect(readGraphFile('not json')).toMatchObject({ status: 'error', cliHint: false });
  });

  it('warns on a newer minor', () => {
    const state = readGraphFile(graphJson({ formatVersion: '1.9' }));
    expect(state.status === 'ready' && state.warning).toStrictEqual(expect.any(String));
  });

  it('reads embedded sources', async () => {
    const state = readGraphFile(graphJson({}));
    if (state.status !== 'ready') throw new Error('expected a ready state');
    expect(state.warning).toBeNull();
    expect(await state.sources.read('src/a.ts')).toBe('abc');
    expect(await state.sources.read('missing.ts')).toBeNull();
    expect(state.sources.openUrl('src/a.ts')).toBeNull();
  });

  it('links to github only when url and commit are set', () => {
    const repo = { label: 'demo', url: 'https://github.com/o/r', commit: 'abc123' };
    const state = readGraphFile(graphJson({ repo }));
    if (state.status !== 'ready') throw new Error('expected a ready state');
    expect(state.sources.openUrl('src/a.ts')).toBe('https://github.com/o/r/blob/abc123/src/a.ts');
  });
});
