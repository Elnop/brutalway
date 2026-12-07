import { useEffect } from 'react';
import { currentHref } from '#src/features/root/lib/currentHref.ts';
import { hasFragment } from '#src/features/root/lib/startingFragment.ts';
import { writeLocation } from '#src/features/root/lib/writeLocation.ts';

export function useInitialFragment(initialFragment: string | undefined): void {
  useEffect(() => {
    if (initialFragment !== undefined && !hasFragment(currentHref())) {
      writeLocation('replace', initialFragment);
    }
  }, [initialFragment]);
}
