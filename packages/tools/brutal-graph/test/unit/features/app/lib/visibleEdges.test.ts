import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const COLLAPSED_LIB = { expanded: new Set<string>(), collapsed: new Set(['lib']) };

describe('visibleEdges', () => {
  it('aggregates counts', () => {
    const graph = syntheticGraph(
      ['main.ts', 'lib/a.ts', 'lib/b.ts'],
      [
        ['main.ts', 'lib/a.ts'],
        ['main.ts', 'lib/b.ts'],
      ],
    );
    const { structure } = viewOf(graph, { overrides: COLLAPSED_LIB });
    assert.deepEqual(visibleEdges(graph, structure), [
      { a: 'f:0', b: 'd:lib', n: 2, graphEdges: [0, 1] },
    ]);
  });

  it('drops edges whose two ends collapse onto the same item', () => {
    const graph = syntheticGraph(['main.ts', 'lib/a.ts', 'lib/b.ts'], [['lib/a.ts', 'lib/b.ts']]);
    const { structure } = viewOf(graph, { overrides: COLLAPSED_LIB });
    assert.deepEqual(visibleEdges(graph, structure), []);
  });

  it('drops edges toward a hidden test', () => {
    const graph = syntheticGraph(['main.ts', 'main.test.ts'], [['main.test.ts', 'main.ts']]);
    const { structure } = viewOf(graph);
    assert.deepEqual(visibleEdges(graph, structure), []);
  });

  it('drops edges toward a hidden test outside the folder', () => {
    const graph = syntheticGraph(
      ['app/a.ts', 'libs/x.ts', 'libs/x.test.ts'],
      [
        ['app/a.ts', 'libs/x.ts'],
        ['app/a.ts', 'libs/x.test.ts'],
      ],
    );
    const { structure } = viewOf(graph, { cwd: 'app' });
    assert.deepEqual(visibleEdges(graph, structure), [
      { a: 'f:0', b: 'o:libs', n: 1, graphEdges: [0] },
    ]);
  });

  it('drops edges between two outside items', () => {
    const graph = syntheticGraph(
      ['app/a.ts', 'libs/x.ts', 'libs/y.ts'],
      [
        ['app/a.ts', 'libs/x.ts'],
        ['libs/x.ts', 'libs/y.ts'],
      ],
    );
    const { structure } = viewOf(graph, { cwd: 'app' });
    assert.deepEqual(visibleEdges(graph, structure), [
      { a: 'f:0', b: 'o:libs', n: 1, graphEdges: [0] },
    ]);
  });

  it('links a file both imported and importing on each side', () => {
    const graph = syntheticGraph(
      ['app/a.ts', 'libs/x.ts'],
      [
        ['app/a.ts', 'libs/x.ts'],
        ['libs/x.ts', 'app/a.ts'],
      ],
    );
    const { structure } = viewOf(graph, { cwd: 'app' });
    assert.deepEqual(visibleEdges(graph, structure), [
      { a: 'f:0', b: 'o:libs', n: 1, graphEdges: [0] },
      { a: 'i:libs', b: 'f:0', n: 1, graphEdges: [1] },
    ]);
  });
});

describe('visibleEdges with external dependencies', () => {
  const graph = sampleExternalGraph();
  const ALL = ['package', 'builtin', 'http'];

  it('adds nothing while the externals are off', () => {
    const { structure } = viewOf(graph);
    assert.deepEqual(visibleEdges(graph, structure), [
      { a: 'f:0', b: 'f:1', n: 1, graphEdges: [0] },
    ]);
  });

  it('links each file to the externals it uses', () => {
    const { structure } = viewOf(graph, { deps: ALL });
    const toReact = visibleEdges(graph, structure).filter((edge) => edge.b === 'x:package:react');
    assert.deepEqual(
      toReact.map((edge) => [edge.a, edge.n, edge.graphEdges, edge.depEdges?.length]),
      [
        ['f:0', 1, [], 1],
        ['f:1', 1, [], 1],
        ['f:2', 1, [], 1],
      ],
    );
    const positions = toReact.flatMap((edge) => edge.depEdges ?? []);
    assert.deepEqual(
      positions.map((position) => graph.externals[graph.externalEdges[position]?.to ?? -1]?.id),
      ['package:react', 'package:react', 'package:react'],
    );
  });

  it('groups the externals of a collapsed folder with a count', () => {
    const { structure } = viewOf(graph, {
      deps: ALL,
      overrides: { expanded: new Set(), collapsed: new Set(['lib']) },
    });
    const grouped = visibleEdges(graph, structure)
      .filter((edge) => edge.a === 'd:lib')
      .map((edge) => [edge.b, edge.n]);
    assert.deepEqual(grouped, [
      ['x:package:react', 2],
      ['x:http:api.github.com', 1],
      ['x:builtin:node:fs', 1],
      ['x:http:?', 1],
    ]);
  });

  it('counts a file once per kind of use', () => {
    const twice = {
      ...graph,
      externalEdges: [
        ...graph.externalEdges,
        { from: 0, to: 0, kind: 'type', locations: [{ line: 9, column: 1 }] },
      ],
    };
    const { structure } = viewOf(twice, { deps: ['package'] });
    const edge = visibleEdges(twice, structure).find(
      (candidate) => candidate.a === 'f:0' && candidate.b === 'x:package:react',
    );
    assert.equal(edge?.n, 2);
  });

  it('leaves out the externals of a kind that is not shown', () => {
    const { structure } = viewOf(graph, { deps: ['http'] });
    const targets = new Set(visibleEdges(graph, structure).map((edge) => edge.b));
    assert.equal(targets.has('x:package:react'), false);
    assert.equal(targets.has('x:http:api.github.com'), true);
  });

  it('computes once per structure', () => {
    const graph = syntheticGraph(['main.ts', 'a.ts'], [['main.ts', 'a.ts']]);
    const { structure } = viewOf(graph);
    assert.equal(visibleEdges(graph, structure), visibleEdges(graph, structure));
  });
});
