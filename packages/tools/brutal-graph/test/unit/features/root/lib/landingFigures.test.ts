import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { landingFigures } from '#src/features/root/lib/landingFigures.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const GRAPH: Graph = {
  formatVersion: '2.0',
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
    { id: 'package:react', kind: 'package', name: 'react' },
    { id: 'package:zod', kind: 'package', name: 'zod' },
    { id: 'builtin:node:fs', kind: 'builtin', name: 'node:fs' },
    { id: 'http:api.dev', kind: 'http', name: 'api.dev' },
  ],
  externalEdges: [],
  unresolved: 0,
  unresolvedImports: [],
};

describe('landingFigures', () => {
  it('counts files and imports with the tests hidden, as the views do, and says how many', () => {
    assert.deepEqual(landingFigures(GRAPH), [
      { label: 'fichiers', value: '2', note: '+ 1 test' },
      { label: 'import', value: '1' },
      { label: 'paquets', value: '2' },
      { label: 'origine HTTP', value: '1' },
    ]);
  });

  it('adds no note when the graph has no test', () => {
    const graph: Graph = {
      ...GRAPH,
      files: GRAPH.files.slice(0, 2),
      edges: GRAPH.edges.slice(0, 1),
    };
    assert.deepEqual(landingFigures(graph).slice(0, 2), [
      { label: 'fichiers', value: '2' },
      { label: 'import', value: '1' },
    ]);
  });

  it('counts the remote and same-origin HTTP groups but not the unknown target', () => {
    const graph: Graph = {
      ...GRAPH,
      externals: [
        { id: 'http:api.dev', kind: 'http', name: 'api.dev', scope: 'remote' },
        { id: 'http:/api', kind: 'http', name: '/api', scope: 'same-origin' },
        { id: 'http:/auth', kind: 'http', name: '/auth', scope: 'same-origin' },
        { id: 'http:?', kind: 'http', name: '?', scope: 'unknown' },
        { id: 'package:react', kind: 'package', name: 'react' },
      ],
    };
    assert.deepEqual(landingFigures(graph).slice(2), [
      { label: 'paquet', value: '1' },
      { label: 'origines HTTP', value: '3' },
    ]);
  });

  it('leaves out the packages and the origins when there are none', () => {
    const graph: Graph = { ...GRAPH, externals: [] };
    assert.deepEqual(landingFigures(graph).slice(2), []);
  });

  it('uses the singular for one file and handles an empty graph', () => {
    const one: Graph = { ...GRAPH, files: GRAPH.files.slice(0, 1), edges: [], externals: [] };
    assert.deepEqual(landingFigures(one), [
      { label: 'fichier', value: '1' },
      { label: 'import', value: '0' },
    ]);
    const empty: Graph = { ...one, files: [] };
    assert.deepEqual(landingFigures(empty), [
      { label: 'fichier', value: '0' },
      { label: 'import', value: '0' },
    ]);
  });
});
