import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { backdropScene } from '#src/features/app/lib/backdropScene.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

function labelsOf(paths: string[], edges: Array<[string, string]> = []): string[] {
  return backdropScene(syntheticGraph(paths, edges)).model.nodes.map((node) => node.label);
}

describe('backdropScene', () => {
  it('draws the top-level folders only, not what they hold', () => {
    assert.deepEqual(labelsOf(['api/a.ts', 'api/deep/b.ts', 'ui/c.ts']), ['api/', 'ui/']);
  });

  it('draws the imports between the folders', () => {
    const scene = backdropScene(syntheticGraph(['api/a.ts', 'ui/c.ts'], [['ui/c.ts', 'api/a.ts']]));
    assert.equal(scene.model.edges.length, 1);
  });

  it('keeps a single folder closed', () => {
    assert.deepEqual(labelsOf(['only/a.ts', 'only/b.ts', 'only/c.ts']), ['only/']);
  });

  it('has nothing to draw on an empty graph', () => {
    assert.deepEqual(labelsOf([]), []);
  });
});
