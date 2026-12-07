import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';

function buildGraph(overrides: Partial<Graph> = {}): Graph {
  return {
    formatVersion: '2.0',
    tool: { name: 'brutal-graph', version: '0.0.0' },
    createdAt: '2026-12-06T00:00:00.000Z',
    repo: { label: 'demo', url: null, commit: null },
    projects: [{ path: '', name: 'demo' }],
    files: [
      { path: 'src/a.ts', role: 'module', lang: 'ts', size: 10 },
      { path: 'src/b.ts', role: 'module', lang: 'ts', size: 20, content: 'export {}' },
    ],
    edges: [{ from: 0, to: 1, kind: 'static', cycle: false }],
    externals: [{ id: 'package:react', kind: 'package', name: 'react' }],
    externalEdges: [
      {
        from: 0,
        to: 0,
        kind: 'static',
        locations: [{ line: 1, column: 15, target: 'react' }],
      },
    ],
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

  it('rejects an unknown major version and names the supported ones', () => {
    for (const formatVersion of ['3.0', '0.9']) {
      const parsed = parseGraphJson(JSON.stringify(buildGraph({ formatVersion })));
      assert.ok('error' in parsed);
      assert.ok(parsed.error.includes(formatVersion));
      assert.match(parsed.error, /1\.x/u);
      assert.match(parsed.error, /2\.x/u);
    }
  });

  it('accepts a newer minor with a warning', () => {
    const parsed = parseGraphJson(JSON.stringify(buildGraph({ formatVersion: '2.3' })));
    assert.ok('graph' in parsed);
    assert.match(parsed.warning ?? '', /2\.3/u);
  });

  it('keeps an unknown external kind of a newer minor', () => {
    const newer = JSON.parse(JSON.stringify(buildGraph({ formatVersion: '2.1' })));
    newer.externals.push({ id: 'env:HOME', kind: 'env', name: 'HOME' });
    newer.externalEdges.push({ from: 1, to: 1, kind: 'read', locations: [{ line: 2, column: 1 }] });
    const parsed = parseGraphJson(JSON.stringify(newer));
    assert.ok('graph' in parsed);
    assert.equal(parsed.graph.externals[1]?.kind, 'env');
    assert.equal(parsed.graph.externalEdges[1]?.kind, 'read');
  });

  it('reads a missing externalEdges as an empty list', () => {
    const older = JSON.parse(JSON.stringify(buildGraph()));
    delete older.externalEdges;
    const parsed = parseGraphJson(JSON.stringify(older));
    assert.ok('graph' in parsed);
    assert.deepEqual(parsed.graph.externalEdges, []);
  });

  it('rejects malformed externals and external edges', () => {
    const noId = JSON.parse(JSON.stringify(buildGraph()));
    delete noId.externals[0].id;
    const outsideFiles = buildGraph({
      externalEdges: [{ from: 9, to: 0, kind: 'static', locations: [] }],
    });
    const outsideExternals = buildGraph({
      externalEdges: [{ from: 0, to: 4, kind: 'static', locations: [] }],
    });
    const badLocation = JSON.parse(JSON.stringify(buildGraph()));
    badLocation.externalEdges[0].locations[0].line = 'one';
    for (const broken of [noId, outsideFiles, outsideExternals, badLocation]) {
      const parsed = parseGraphJson(JSON.stringify(broken));
      assert.ok('error' in parsed);
      assert.match(parsed.error, /external/u);
    }
  });

  it('reads a 1.0 graph and converts its externals to package nodes without edges', () => {
    const legacy = JSON.parse(JSON.stringify(buildGraph({ formatVersion: '1.0' })));
    legacy.externals = [
      { name: 'react', count: 4 },
      { name: 'node:fs', count: 1 },
    ];
    delete legacy.externalEdges;
    const parsed = parseGraphJson(JSON.stringify(legacy));
    assert.ok('graph' in parsed);
    assert.equal(parsed.warning, null);
    assert.equal(parsed.graph.formatVersion, '2.0');
    assert.deepEqual(parsed.graph.externals, [
      { id: 'package:react', kind: 'package', name: 'react' },
      { id: 'builtin:node:fs', kind: 'builtin', name: 'node:fs' },
    ]);
    assert.deepEqual(parsed.graph.externalEdges, []);
  });

  it('merges the 1.0 externals that name the same node', () => {
    const legacy = JSON.parse(JSON.stringify(buildGraph({ formatVersion: '1.0' })));
    legacy.externals = [
      { name: 'fs', count: 2 },
      { name: 'node:fs', count: 1 },
    ];
    delete legacy.externalEdges;
    const parsed = parseGraphJson(JSON.stringify(legacy));
    assert.ok('graph' in parsed);
    assert.deepEqual(parsed.graph.externals, [
      { id: 'builtin:node:fs', kind: 'builtin', name: 'node:fs' },
    ]);
  });

  it('rejects two externals with the same id', () => {
    const duplicated = JSON.parse(JSON.stringify(buildGraph()));
    duplicated.externals.push({ ...duplicated.externals[0] });
    const parsed = parseGraphJson(JSON.stringify(duplicated));
    assert.ok('error' in parsed);
    assert.match(parsed.error, /external.*id/u);
  });

  it('keeps the scope of an http external and rejects a scope that is not a string', () => {
    const scoped = JSON.parse(JSON.stringify(buildGraph()));
    scoped.externals.push({ id: 'http:?', kind: 'http', name: '?', scope: 'unknown' });
    const parsed = parseGraphJson(JSON.stringify(scoped));
    assert.ok('graph' in parsed);
    assert.equal(parsed.graph.externals[1]?.scope, 'unknown');
    scoped.externals[1].scope = 3;
    assert.ok('error' in parseGraphJson(JSON.stringify(scoped)));
  });

  it('rejects a 1.0 graph whose externals are malformed', () => {
    const legacy = JSON.parse(JSON.stringify(buildGraph({ formatVersion: '1.0' })));
    legacy.externals = [{ name: 3, count: 1 }];
    const parsed = parseGraphJson(JSON.stringify(legacy));
    assert.ok('error' in parsed);
  });

  it('replaces unknown enum values of a newer minor with fallbacks and keeps the warning', () => {
    const graph = JSON.parse(JSON.stringify(buildGraph({ formatVersion: '2.3' })));
    graph.files[0].role = 'worker';
    graph.files[1].lang = 'rs';
    graph.edges[0].kind = 'macro';
    const parsed = parseGraphJson(JSON.stringify(graph));
    assert.ok('graph' in parsed);
    assert.match(parsed.warning ?? '', /2\.3/u);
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
