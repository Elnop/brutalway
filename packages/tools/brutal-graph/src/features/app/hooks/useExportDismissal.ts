import { useEffect } from 'react';
import type { RefObject } from 'react';

type Dismissal = { open: boolean; root: RefObject<HTMLElement | null>; close: () => void };

export function useExportDismissal({ open, root, close }: Dismissal): void {
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function onPointerDown(event: PointerEvent): void {
      if (event.target instanceof Node && root.current?.contains(event.target) !== true) {
        close();
      }
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        close();
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, root, close]);
}
