import type { GraphScreen } from '@/shared/features/graph-route/GraphRouteTypes.ts';

const SHORT_COMMIT_LENGTH = 7;

export function sourceLabel(screen: GraphScreen, fileName: string, commit: string | null): string {
  if (screen === 'file') return fileName;
  if (commit === null) return '';
  return `@${commit.slice(0, SHORT_COMMIT_LENGTH)}`;
}
