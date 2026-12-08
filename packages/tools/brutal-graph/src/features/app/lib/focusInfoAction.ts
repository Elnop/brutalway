import type { FocusIntent, ViewAction } from '#src/features/app/AppTypes.ts';

export function focusInfoAction(
  action: ViewAction,
  inDrawing: (file: number) => boolean,
): FocusIntent {
  if (action.type === 'revealFile') {
    return { kind: inDrawing(action.file) ? 'select' : 'folderView', file: action.file };
  }
  if (action.type === 'panel' && action.side === 'info' && !action.open) {
    return { kind: 'clear' };
  }
  return { kind: 'none' };
}
