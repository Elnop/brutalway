import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function projectName(title: string | undefined, graph: Graph): string {
  return title ?? graph.repo.label;
}
