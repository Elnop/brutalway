import type { Backdropped } from '#src/features/root/RootTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function landingBackdrop<Backdrop>(
  views: Array<Backdropped<Backdrop>>,
  graph: Graph,
): Backdrop | null {
  const backdrop = views.find((view) => view.backdrop !== undefined)?.backdrop;
  return backdrop === undefined ? null : backdrop(graph);
}
