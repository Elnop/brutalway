import type { GraphScreen } from '@/shared/graph-route/GraphRouteTypes.ts';

type FileLostContext = {
  screen: GraphScreen;
  reload: boolean;
  lost: boolean;
};

export function nextFileLost({ screen, reload, lost }: FileLostContext): boolean {
  if (reload) return true;
  return screen === 'form' && lost;
}
