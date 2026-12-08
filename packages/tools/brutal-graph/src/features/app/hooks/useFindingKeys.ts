import { useEffect } from 'react';
import type { FindingKeyHandlers } from '#src/features/app/AppTypes.ts';
import { findingKeyAction } from '#src/features/app/lib/findingKeyAction.ts';
import { isInsideExport } from '#src/features/app/lib/isInsideExport.ts';
import { isTypingTarget } from '#src/features/app/lib/isTypingTarget.ts';

function isMuted(event: KeyboardEvent): boolean {
  const modified = event.ctrlKey || event.metaKey || event.altKey;
  return modified || event.defaultPrevented || isInsideExport(event.target);
}

export function useFindingKeys(handlers: FindingKeyHandlers): void {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      const key = findingKeyAction(event.key, isTypingTarget(event.target));
      if (key !== null && !isMuted(event)) {
        event.preventDefault();
        handlers[key]();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
