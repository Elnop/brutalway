import { useEffect } from 'react';
import { historyWrite } from '#src/features/root/lib/historyWrite.ts';
import { hasFragment } from '#src/features/root/lib/startingFragment.ts';

export function useInitialFragment(initialFragment: string | undefined): void {
  useEffect(() => {
    if (initialFragment !== undefined && !hasFragment(window.location.href)) {
      historyWrite(window.history, window.location.hash, 'replace', initialFragment);
    }
  }, [initialFragment]);
}
