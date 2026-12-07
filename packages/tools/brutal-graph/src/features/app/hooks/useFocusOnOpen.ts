import { useEffect } from 'react';
import type { RefObject } from 'react';

export function useFocusOnOpen(open: boolean, panel: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (open) {
      panel.current?.querySelector<HTMLElement>('input, button')?.focus();
    }
  }, [open, panel]);
}
