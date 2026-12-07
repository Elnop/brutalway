import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { landingFigures } from '#src/features/root/lib/landingFigures.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const GRAPH: Graph = {
  formatVersion: '1.0',
  tool: { name: 'brutal-graph', version: '0' },
  createdAt: '',
  repo: { label: 'demo', url: null, commit: null },
  projects: [],
  files: [
    { path: 'a.ts', role: 'module', lang: 'ts', size: 1 },
    { path: 'b.ts', role: 'module', lang: 'ts', size: 1 },
    { path: 'c.ts', role: 'test', lang: 'ts', size: 1 },
  ],
  edges: [
    { from: 0, to: 1, kind: 'static', cycle: false },
    { from: 2, to: 0, kind: 'static', cycle: false },
  ],
  externals: [
    { name: 'react', count: 2 },
    { name: 'zod', count: 1 },
  ],
  unresolved: 0,
  unresolvedImports: [],
};

describe('landingFigures', () => {
  it('counts files, imports and external packages', () => {
    assert.deepEqual(landingFigures(GRAPH), [
      { label: 'fichiers', value: '3' },
      { label: 'imports', value: '2' },
      { label: 'paquets externes', value: '2' },
    ]);
  });
});
