import { useEffect } from 'react';
import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { escapeTargetAction } from '#src/features/app/lib/escapeTargetAction.ts';

export function useTargetEscape(state: ViewState, onAction: (action: ViewAction) => void): void {
  const { picking } = state;
  const active = state.target !== null || picking;
  const settingsOpen = state.showSettings;
  useEffect(() => {
    if (!active || settingsOpen) {
      return undefined;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        onAction(escapeTargetAction(picking));
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active, picking, settingsOpen, onAction]);
}
