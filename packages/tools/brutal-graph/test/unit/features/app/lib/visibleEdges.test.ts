import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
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
