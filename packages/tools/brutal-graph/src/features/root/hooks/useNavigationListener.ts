import { useEffect } from 'react';
import type { SetLocationState } from '#src/features/root/components/ComponentTypes.ts';
import { navigatedState } from '#src/features/root/lib/navigatedState.ts';

export function useNavigationListener(setState: SetLocationState): void {
  useEffect(() => {
    function onNavigate(): void {
      setState((previous) => navigatedState(previous, window.location.hash));
    }
    window.addEventListener('popstate', onNavigate);
    window.addEventListener('hashchange', onNavigate);
    return () => {
      window.removeEventListener('popstate', onNavigate);
      window.removeEventListener('hashchange', onNavigate);
    };
  }, [setState]);
}
