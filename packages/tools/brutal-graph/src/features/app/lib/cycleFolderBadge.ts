import type { FolderBadge, ItemKey, LayerContext } from '#src/features/app/AppTypes.ts';
import { cycleFolderCounts } from '#src/features/app/lib/cycleFolderCounts.ts';

export function cycleFolderBadge(context: LayerContext, key: ItemKey): FolderBadge | null {
  if (!key.startsWith('d:')) {
    return null;
  }
  const count = cycleFolderCounts(context.graph).get(key.slice(2)) ?? 0;
  return count === 0 ? null : { className: 'bg-badge-cycle', text: `↻ ${count}` };
}
