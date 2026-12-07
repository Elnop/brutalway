import { useEffect } from 'react';
import type { RefObject } from 'react';
import type { ViewAction } from '#src/features/app/AppTypes.ts';
import { escapeAction } from '#src/features/app/lib/escapeAction.ts';

type EscapeTarget = {
  active: boolean;
  anchor: RefObject<HTMLElement | null>;
  onAction: (action: ViewAction) => void;
};

export function useEscapeKey({ active, anchor, onAction }: EscapeTarget): void {
  useEffect(() => {
    const root = anchor.current?.closest('.bg-app');
    if (!active || !root) {
      return undefined;
    }
    function onKeyDown(event: Event): void {
      const action = event instanceof KeyboardEvent ? escapeAction(event.key) : null;
      if (action !== null) {
        onAction(action);
        anchor.current?.focus();
      }
    }
    root.addEventListener('keydown', onKeyDown);
    return () => root.removeEventListener('keydown', onKeyDown);
  }, [active, anchor, onAction]);
}
