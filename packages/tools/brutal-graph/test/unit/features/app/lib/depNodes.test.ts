import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { depNodes } from '#src/features/app/lib/depNodes.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const GRAPH = sampleExternalGraph();

function nodesOf(deps: readonly string[], cwd = '') {
  const { structure } = viewOf(GRAPH, { cwd, deps });
  return depNodes(GRAPH, structure.leafOf, deps);
}

describe('depNodes', () => {
  it('builds nothing while no kind is shown', () => {
    assert.deepEqual(nodesOf([]), []);
  });

  it('builds one node per used external with the files that use it, tests hidden', () => {
    const nodes = nodesOf(['package', 'builtin', 'http']);
    assert.deepEqual(
      nodes.map((node) => [node.key, node.files]),
      [
        ['x:package:react', [0, 1, 2]],
        ['x:builtin:node:fs', [2]],
        ['x:http:api.github.com', [1]],
        ['x:http:/api', [0]],
        ['x:http:?', [2]],
      ],
    );
    assert.equal(nodes[0]?.index, 0);
    assert.equal(nodes[0]?.external.name, 'react');
  });

  it('keeps only the shown kinds', () => {
    assert.deepEqual(
      nodesOf(['http']).map((node) => node.key),
      ['x:http:api.github.com', 'x:http:/api', 'x:http:?'],
    );
  });

  it('counts only the files of the current folder', () => {
    assert.deepEqual(
      nodesOf(['package', 'builtin', 'http'], 'lib').map((node) => [node.key, node.files]),
      [
        ['x:package:react', [1, 2]],
        ['x:builtin:node:fs', [2]],
        ['x:http:api.github.com', [1]],
        ['x:http:?', [2]],
      ],
    );
  });

  it('ignores the kinds this version does not draw', () => {
    assert.deepEqual(nodesOf(['database']), []);
  });
});
