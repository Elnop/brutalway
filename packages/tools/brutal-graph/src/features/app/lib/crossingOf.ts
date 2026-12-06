import type { Crossing, ExtGroup } from '#src/features/app/AppTypes.ts';
import { isInside } from '#src/features/app/lib/isInside.ts';
import { outsideGroup } from '#src/features/app/lib/outsideGroup.ts';
import type { Graph, GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

function pathOf(graph: Graph, file: number): string {
  return graph.files[file]?.path ?? '';
}

function outsideGroupOf(cwd: string, path: string, side: 'in' | 'out'): ExtGroup {
  const group = outsideGroup(cwd, path);
  return {
    kind: 'ext',
    key: `${side === 'out' ? 'o' : 'i'}:${group}`,
    group,
    side,
    isFile: group === path,
  };
}

export function crossingOf(graph: Graph, cwd: string, edge: GraphEdge): Crossing | null {
  const fromInside = isInside(cwd, pathOf(graph, edge.from));
  if (fromInside === isInside(cwd, pathOf(graph, edge.to))) {
    return null;
  }
  const file = fromInside ? edge.to : edge.from;
  return { file, group: outsideGroupOf(cwd, pathOf(graph, file), fromInside ? 'out' : 'in') };
}
