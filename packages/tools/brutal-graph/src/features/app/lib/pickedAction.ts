import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';

const KEEP_PICKING: ViewAction = { type: 'pick', open: true };

function pickedFile(file: number | null): ViewAction {
  return file === null ? KEEP_PICKING : { type: 'target', file };
}

export function pickedAction(state: ViewState, action: ViewAction): ViewAction {
  if (!state.picking) {
    return action;
  }
  if (action.type === 'revealFile') {
    return pickedFile(action.file);
  }
  if (action.type === 'select') {
    return pickedFile(fileOfKey(action.key));
  }
  return action.type === 'enter' ? KEEP_PICKING : action;
}
