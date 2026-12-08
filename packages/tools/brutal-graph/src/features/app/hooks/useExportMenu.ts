import { useCallback, useReducer } from 'react';
import type { RefObject } from 'react';
import { INITIAL_EXPORT_STATE } from '#src/features/app/configs/AppConfig.ts';
import type { DrawingContent, ExportContent } from '#src/features/app/AppTypes.ts';
import type { ExportMenuModel } from '#src/features/app/components/ComponentTypes.ts';
import { useExportDismissal } from '#src/features/app/hooks/useExportDismissal.ts';
import { useExportRun } from '#src/features/app/hooks/useExportRun.ts';
import { exportReducer } from '#src/features/app/lib/exportReducer.ts';
import { framingChoice } from '#src/features/app/lib/framingChoice.ts';

type ExportMenuInput = {
  root: RefObject<HTMLElement | null>;
  content: ExportContent | DrawingContent;
};

export function useExportMenu({ root, content }: ExportMenuInput): ExportMenuModel {
  const [state, dispatch] = useReducer(exportReducer, INITIAL_EXPORT_STATE);
  const close = useCallback(() => dispatch({ type: 'close' }), []);
  const runner = useExportRun({ root, content, state, dispatch });
  useExportDismissal({ open: state.open, root, close });
  return {
    ...state,
    framingChoice: framingChoice(content),
    canCopy: runner.canCopy,
    dispatch,
    onRun: runner.run,
  };
}
