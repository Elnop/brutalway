import type { Focus, PathHighlight, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { browsedPath } from '#src/features/app/lib/statePaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function pathHighlight(
  graph: Graph,
  state: ViewState,
  structure: Structure,
): PathHighlight | null {
  const keys = (browsedPath(graph, state) ?? []).flatMap((file) => {
    const key = structure.leafOf.get(file);
    return key === undefined ? [] : [key];
  });
  if (keys.length === 0) {
    return null;
  }
  return {
    nodes: new Set(keys),
    edges: new Set(keys.slice(1).map((key, step) => `${keys[step] ?? ''}|${key}`)),
  };
}

export function pathFocus(focus: Focus | null, path: PathHighlight | null): Focus | null {
  if (focus === null || path === null) {
    return focus;
  }
  return { ...focus, lit: new Set([...focus.lit, ...path.nodes]) };
}
