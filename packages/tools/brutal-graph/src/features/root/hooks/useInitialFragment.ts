import { useEffect } from 'react';
import { writeLocation } from '#src/features/root/lib/writeLocation.ts';

export function useInitialFragment(initialFragment: string | undefined): void {
  useEffect(() => {
    if (initialFragment !== undefined && window.location.hash === '') {
      writeLocation('replace', initialFragment);
    }
  }, [initialFragment]);
}
