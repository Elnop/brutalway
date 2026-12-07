import { useCallback } from 'react';
import type { SetLocationState } from '#src/features/root/components/ComponentTypes.ts';
import type { HistoryMode } from '#src/features/root/RootTypes.ts';
import { writeLocation } from '#src/features/root/lib/writeLocation.ts';

type FragmentWriters = { push: (fragment: string) => void; replace: (fragment: string) => void };

export function useFragmentWriters(setState: SetLocationState): FragmentWriters {
  const write = useCallback(
    (mode: HistoryMode, fragment: string) => {
      writeLocation(mode, fragment);
      setState((previous) => ({ ...previous, fragment }));
    },
    [setState],
  );
  return {
    push: useCallback((fragment: string) => write('push', fragment), [write]),
    replace: useCallback((fragment: string) => write('replace', fragment), [write]),
  };
}
