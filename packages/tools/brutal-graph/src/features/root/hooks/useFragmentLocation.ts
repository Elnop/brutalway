import { useMemo, useState } from 'react';
import type { FragmentLocation } from '#src/features/root/components/ComponentTypes.ts';
import type { LocationState } from '#src/features/root/RootTypes.ts';
import { currentHash } from '#src/features/root/lib/currentHash.ts';
import { currentHref } from '#src/features/root/lib/currentHref.ts';
import { startingFragment } from '#src/features/root/lib/startingFragment.ts';
import { useFragmentWriters } from '#src/features/root/hooks/useFragmentWriters.ts';
import { useInitialFragment } from '#src/features/root/hooks/useInitialFragment.ts';
import { useNavigationListener } from '#src/features/root/hooks/useNavigationListener.ts';

function startingState(initialFragment: string | undefined): LocationState {
  return { fragment: startingFragment(currentHref(), currentHash(), initialFragment), revision: 0 };
}

export function useFragmentLocation(initialFragment?: string): FragmentLocation {
  const [state, setState] = useState(() => startingState(initialFragment));
  useInitialFragment(initialFragment);
  useNavigationListener(setState);
  const { push, replace } = useFragmentWriters(setState);
  return useMemo(() => ({ ...state, push, replace }), [state, push, replace]);
}
