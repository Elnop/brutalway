import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';

function buildGraph(overrides: Partial<Graph> = {}): Graph {
  return {
    formatVersion: '1.0',
    tool: { name: 'brutal-graph', version: '0.0.0' },
    createdAt: '2026-12-06T00:00:00.000Z',
    repo: { label: 'demo', url: null, commit: null },
    projects: [{ path: '', name: 'demo' }],
    files: [
      { path: 'src/a.ts', role: 'module', lang: 'ts', size: 10 },
      { path: 'src/b.ts', role: 'module', lang: 'ts', size: 20, content: 'export {}' },
    ],
    edges: [{ from: 0, to: 1, kind: 'static', cycle: false }],
    externals: [{ name: 'react', count: 1 }],
    unresolved: 1,
    unresolvedImports: [{ from: 1, specifier: './gone' }],
    ...overrides,
  };
}

describe('parseGraphJson', () => {
  it('accepts a valid graph without warning', () => {
    const graph = buildGraph();
    const parsed = parseGraphJson(JSON.stringify(graph));
    assert.deepEqual(parsed, { graph, warning: null });
  });

  it('rejects invalid JSON with a message', () => {
    const parsed = parseGraphJson('{nope');
    assert.ok('error' in parsed);
    assert.match(parsed.error, /JSON/u);
  });

  it('rejects a JSON without formatVersion with a message', () => {
    const parsed = parseGraphJson('{"files": []}');
    assert.ok('error' in parsed);
    assert.match(parsed.error, /brutal-graph/u);
  });

  it('rejects a newer major version', () => {
    const parsed = parseGraphJson(JSON.stringify(buildGraph({ formatVersion: '2.0' })));
    assert.ok('error' in parsed);
    assert.match(parsed.error, /2\.0/u);
  });

  it('accepts a newer minor with a warning', () => {
    const parsed = parseGraphJson(JSON.stringify(buildGraph({ formatVersion: '1.3' })));
    assert.ok('graph' in parsed);
    assert.match(parsed.warning ?? '', /1\.3/u);
  });

  it('replaces unknown enum values of a newer minor with fallbacks and keeps the warning', () => {
    const graph = JSON.parse(JSON.stringify(buildGraph({ formatVersion: '1.3' })));
    graph.files[0].role = 'worker';
    graph.files[1].lang = 'rs';
    graph.edges[0].kind = 'macro';
    const parsed = parseGraphJson(JSON.stringify(graph));
    assert.ok('graph' in parsed);
    assert.match(parsed.warning ?? '', /1\.3/u);
    assert.equal(parsed.graph.files[0]?.role, 'module');
    assert.equal(parsed.graph.files[1]?.lang, 'ts');
    assert.equal(parsed.graph.edges[0]?.kind, 'static');
  });

  it('rejects an unknown edge kind or lang with the supported version', () => {
    const unknownKind = JSON.parse(JSON.stringify(buildGraph()));
    unknownKind.edges[0].kind = 'macro';
    const unknownLang = JSON.parse(JSON.stringify(buildGraph()));
    unknownLang.files[0].lang = 'rs';
    assert.ok('error' in parseGraphJson(JSON.stringify(unknownKind)));
    assert.ok('error' in parseGraphJson(JSON.stringify(unknownLang)));
  });

  it('reads a missing unresolvedImports as an empty list', () => {
    const older = JSON.parse(JSON.stringify(buildGraph()));
    delete older.unresolvedImports;
    const parsed = parseGraphJson(JSON.stringify(older));
    assert.ok('graph' in parsed);
    assert.deepEqual(parsed.graph.unresolvedImports, []);
  });

  it('rejects a graph without a valid unresolvedImports list', () => {
    const outside = buildGraph({ unresolvedImports: [{ from: 9, specifier: './x' }] });
    const unnamed = JSON.parse(JSON.stringify(buildGraph()));
    unnamed.unresolvedImports[0].specifier = 3;
    assert.ok('error' in parseGraphJson(JSON.stringify(outside)));
    assert.ok('error' in parseGraphJson(JSON.stringify(unnamed)));
  });

  it('rejects an edge index outside files', () => {
    const graph = buildGraph({ edges: [{ from: 0, to: 5, kind: 'static', cycle: false }] });
    const parsed = parseGraphJson(JSON.stringify(graph));
    assert.ok('error' in parsed);
    assert.match(parsed.error, /edge/u);
  });

  it('rejects a file with an unknown role', () => {
    const graph = JSON.parse(JSON.stringify(buildGraph()));
    graph.files[0].role = 'weird';
    const parsed = parseGraphJson(JSON.stringify(graph));
    assert.ok('error' in parsed);
    assert.match(parsed.error, /role/u);
  });

  it('rejects a document that is not an object', () => {
    const parsed = parseGraphJson('[]');
    assert.ok('error' in parsed);
  });

  it('accepts the optional assets count', () => {
    const graph = buildGraph({ assets: 3 });
    assert.deepEqual(parseGraphJson(JSON.stringify(graph)), { graph, warning: null });
  });

  it('rejects an assets count that is not a non-negative integer', () => {
    const parsed = parseGraphJson(JSON.stringify(buildGraph({ assets: -1 })));
    assert.ok('error' in parsed);
    assert.match(parsed.error, /assets/u);
  });
});
