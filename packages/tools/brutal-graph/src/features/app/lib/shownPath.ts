import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function shownPath(graph: Graph, path: string, folder: boolean): string {
  const prefix = `${graph.repo.label}/`;
  if (path === '') {
    return prefix;
  }
  return `${prefix}${path}${folder ? '/' : ''}`;
}
