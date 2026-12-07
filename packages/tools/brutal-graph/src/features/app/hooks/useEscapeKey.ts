import { useEffect } from 'react';
import type { ViewAction } from '#src/features/app/AppTypes.ts';
import { escapeAction } from '#src/features/app/lib/escapeAction.ts';

export function useEscapeKey(active: boolean, onAction: (action: ViewAction) => void): void {
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    function onKeyDown(event: KeyboardEvent): void {
      const action = escapeAction(event.key);
      if (action !== null) {
        onAction(action);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active, onAction]);
}
