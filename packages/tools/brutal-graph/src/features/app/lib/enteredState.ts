import type { ItemKey, ViewState } from '#src/features/app/AppTypes.ts';
import { goState } from '#src/features/app/lib/goState.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function enteredState(graph: Graph, state: ViewState, key: ItemKey): ViewState {
  const item = itemOf(stateStructure(graph, state), key);
  if (item?.kind === 'dir') {
    return item.path === state.cwd ? state : goState(state, item.path);
  }
  if (item?.kind !== 'ext') {
    return state;
  }
  const [file] = item.files;
  if (item.isFile && file !== undefined) {
    return goState(state, parentOf(item.group), `f:${file}`);
  }
  return goState(state, item.group);
}
