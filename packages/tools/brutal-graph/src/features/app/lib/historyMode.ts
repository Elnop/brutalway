import type { RoutedState } from '#src/features/app/AppTypes.ts';

export function historyMode(previous: RoutedState, next: RoutedState): 'push' | 'replace' {
  const moved =
    previous.view !== next.view ||
    previous.cwd !== next.cwd ||
    previous.selected !== next.selected ||
    previous.target !== next.target;
  return moved ? 'push' : 'replace';
}
