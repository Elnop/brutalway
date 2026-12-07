import type { ViewState } from '#src/features/app/AppTypes.ts';
import { browsedPath } from '#src/features/app/lib/statePaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function closedWithTests(graph: Graph, previous: ViewState, next: ViewState): ViewState {
  const hidingTests = !previous.hideTests && next.hideTests;
  const throughTests = (browsedPath(graph, previous) ?? []).some(
    (file) => graph.files[file]?.role === 'test',
  );
  return hidingTests && throughTests ? { ...next, target: null } : next;
}
