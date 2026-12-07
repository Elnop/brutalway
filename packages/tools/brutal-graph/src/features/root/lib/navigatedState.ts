import type { LocationState } from '#src/features/root/RootTypes.ts';
import { sameFragment } from '#src/features/root/lib/sameFragment.ts';

export function navigatedState(previous: LocationState, hash: string): LocationState {
  return sameFragment(previous.fragment, hash)
    ? previous
    : { fragment: hash, revision: previous.revision + 1 };
}
