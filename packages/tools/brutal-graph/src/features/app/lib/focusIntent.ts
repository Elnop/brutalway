import type { FindingEvent, FocusIntent, FocusOutcome } from '#src/features/app/AppTypes.ts';
import { folderViewFragment } from '#src/features/app/lib/folderViewFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function focusIntent(
  graph: Graph,
  showTests: boolean,
  layer: 'cycles' | 'hot',
  intent: FocusIntent,
): FocusOutcome<FindingEvent> {
  switch (intent.kind) {
    case 'select':
      return { event: { type: 'select', file: intent.file } };
    case 'clear':
      return { event: { type: 'select', file: null } };
    case 'folderView':
      return { jump: folderViewFragment(graph, intent.file, layer, showTests) };
    case 'none':
      return null;
  }
}
