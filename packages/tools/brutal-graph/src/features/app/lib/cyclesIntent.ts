import type { CyclesOutcome, CyclesState, FocusIntent } from '#src/features/app/AppTypes.ts';
import { folderViewFragment } from '#src/features/app/lib/folderViewFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesIntent(graph: Graph, state: CyclesState, intent: FocusIntent): CyclesOutcome {
  switch (intent.kind) {
    case 'select':
      return { event: { type: 'select', file: intent.file } };
    case 'clear':
      return { event: { type: 'select', file: null } };
    case 'folderView':
      return { jump: folderViewFragment(graph, intent.file, 'cycles', state.showTests) };
    case 'none':
      return null;
  }
}
