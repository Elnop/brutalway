import { useEffect } from 'react';
import type { ViewAction } from '#src/features/app/AppTypes.ts';

export function useTargetEscape(active: boolean, onAction: (action: ViewAction) => void): void {
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onAction({ type: 'target', file: null });
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active, onAction]);
}
