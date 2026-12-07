import type { RoutedState } from '#src/features/app/AppTypes.ts';

export function historyMode(previous: RoutedState, next: RoutedState): 'push' | 'replace' {
  const sameKinds = previous.ext.join(',') === next.ext.join(',');
  const moved =
    previous.view !== next.view ||
    previous.cwd !== next.cwd ||
    (sameKinds && previous.selected !== next.selected) ||
    previous.target !== next.target;
  return moved ? 'push' : 'replace';
}
