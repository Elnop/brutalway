import type { KeyboardEvent } from 'react';
import { nextTabId } from '@/features/landing/features/errors/nextTabId.ts';

export function useTabKeys(
  ids: string[],
  selectedId: string,
  onSelect: (id: string) => void,
): (event: KeyboardEvent<HTMLElement>) => void {
  return (event) => {
    const target = nextTabId(ids, selectedId, event.key);
    if (target === undefined) return;
    event.preventDefault();
    onSelect(target);
    document.getElementById(`error-tab-${target}`)?.focus();
  };
}
