import { useCallback } from 'react';
import { LANDING_FRAGMENT } from '#src/features/root/RootConfig.ts';
import type { RootNavigation } from '#src/features/root/components/ComponentTypes.ts';
import type { EntryPoint } from '#src/features/root/RootTypes.ts';
import { entryFragment } from '#src/features/root/lib/entryFragment.ts';

export function useRootNavigation(
  push: (fragment: string) => void,
  preferredItems: () => string | null,
): RootNavigation {
  return {
    goHome: useCallback(() => push(LANDING_FRAGMENT), [push]),
    openEntry: useCallback(
      (entry: EntryPoint) => push(entryFragment(entry, preferredItems())),
      [push, preferredItems],
    ),
  };
}
