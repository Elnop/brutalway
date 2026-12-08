import { useEffect } from 'react';
import type { FindingKeyHandlers } from '#src/features/app/AppTypes.ts';
import { findingKeyAction } from '#src/features/app/lib/findingKeyAction.ts';
import { isTypingTarget } from '#src/features/app/lib/isTypingTarget.ts';

function isModified(event: KeyboardEvent): boolean {
  return event.ctrlKey || event.metaKey || event.altKey;
}

export function useFindingKeys(handlers: FindingKeyHandlers): void {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      const key = findingKeyAction(event.key, isTypingTarget(event.target));
      if (key !== null && !isModified(event)) {
        event.preventDefault();
        handlers[key]();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
