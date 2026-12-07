import type { GraphScreen } from '@/shared/graph-route/GraphRouteTypes.ts';
import { screenLabel } from '@/features/graph/lib/screenLabel.ts';

export function barLabel(
  screen: GraphScreen,
  repository: string,
  fileName: string,
  commit: string | null,
): string {
  return screen === 'file' ? fileName : screenLabel(repository, commit);
}
