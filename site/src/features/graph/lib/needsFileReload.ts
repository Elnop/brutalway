import type { GraphScreen } from '@/shared/features/graph-route/GraphRouteTypes.ts';

export function needsFileReload(screen: GraphScreen, hasFile: boolean): boolean {
  return screen === 'file' && !hasFile;
}
