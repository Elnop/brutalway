import type { Graph, GraphEdge, ImportKind } from '#src/shared/graph-format/GraphTypes.ts';
import { REACT } from '#test/support/lib/ExternalsConfig.ts';
import { externalGraph } from '#test/support/lib/externalGraph.ts';

const HOT_PATHS = ['app/main.ts', 'lib/a.ts', 'lib/b.ts', 'lib/c.test.ts', 'ui/v.ts'];

const HOT_EDGES: Array<[string, string]> = [
  ['app/main.ts', 'lib/a.ts'],
  ['app/main.ts', 'lib/b.ts'],
  ['lib/b.ts', 'lib/a.ts'],
  ['ui/v.ts', 'lib/a.ts'],
  ['lib/c.test.ts', 'lib/a.ts'],
];

function extraEdge(from: string, to: string, kind: ImportKind): GraphEdge {
  return { from: HOT_PATHS.indexOf(from), to: HOT_PATHS.indexOf(to), kind, cycle: false };
}

export function hotGraph(): Graph {
  const graph = externalGraph(
    HOT_PATHS,
    HOT_EDGES,
    [REACT],
    [
      { file: 'app/main.ts', external: 'package:react' },
      { file: 'lib/a.ts', external: 'package:react' },
    ],
  );
  return {
    ...graph,
    edges: [
      ...graph.edges,
      extraEdge('app/main.ts', 'lib/a.ts', 'type'),
      extraEdge('ui/v.ts', 'lib/b.ts', 'reexport'),
    ],
  };
}
