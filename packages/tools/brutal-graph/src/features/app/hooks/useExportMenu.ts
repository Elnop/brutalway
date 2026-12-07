import { useCallback, useReducer } from 'react';
import type { RefObject } from 'react';
import { INITIAL_EXPORT_STATE } from '#src/features/app/AppConfig.ts';
import type { ExportContent } from '#src/features/app/AppTypes.ts';
import type { ExportMenuModel } from '#src/features/app/components/ComponentTypes.ts';
import { useExportDismissal } from '#src/features/app/hooks/useExportDismissal.ts';
import { useExportRun } from '#src/features/app/hooks/useExportRun.ts';
import { exportReducer } from '#src/features/app/lib/exportReducer.ts';

type ExportMenuInput = { root: RefObject<HTMLElement | null>; content: ExportContent };

export function useExportMenu({ root, content }: ExportMenuInput): ExportMenuModel {
  const [state, dispatch] = useReducer(exportReducer, INITIAL_EXPORT_STATE);
  const close = useCallback(() => dispatch({ type: 'close' }), []);
  const runner = useExportRun({ root, content, state, dispatch });
  useExportDismissal({ open: state.open, root, close });
  return { ...state, canCopy: runner.canCopy, dispatch, onRun: runner.run };
}
