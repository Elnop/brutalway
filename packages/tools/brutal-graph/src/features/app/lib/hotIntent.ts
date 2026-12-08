import type { FocusIntent, HotOutcome, HotState } from '#src/features/app/AppTypes.ts';
import { folderViewFragment } from '#src/features/app/lib/folderViewFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotIntent(graph: Graph, state: HotState, intent: FocusIntent): HotOutcome {
  switch (intent.kind) {
    case 'select':
      return { event: { type: 'select', file: intent.file } };
    case 'clear':
      return { event: { type: 'select', file: null } };
    case 'folderView':
      return { jump: folderViewFragment(graph, intent.file, 'hot', state.showTests) };
    case 'none':
      return null;
  }
}
