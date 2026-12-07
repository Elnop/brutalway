import type { HistoryMode, HistoryWriter } from '#src/features/root/RootTypes.ts';
import { sameFragment } from '#src/features/root/lib/sameFragment.ts';

function hashOf(fragment: string): string {
  return fragment.startsWith('#') ? fragment : `#${fragment}`;
}

export function historyWrite(
  history: HistoryWriter,
  currentHash: string,
  mode: HistoryMode,
  fragment: string,
): void {
  if (sameFragment(currentHash, fragment)) {
    return;
  }
  try {
    if (mode === 'push') {
      history.pushState(null, '', hashOf(fragment));
    } else {
      history.replaceState(null, '', hashOf(fragment));
    }
  } catch {
    return;
  }
}
