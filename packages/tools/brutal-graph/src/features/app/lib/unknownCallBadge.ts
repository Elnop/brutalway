import type { FolderBadge, ItemKey, SceneContext } from '#src/features/app/AppTypes.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';

const BADGE: FolderBadge = { className: 'bg-badge-unknown', text: '?' };

export function unknownCallBadge(context: SceneContext, key: ItemKey): FolderBadge | null {
  if (context.unknownCallers.size === 0) {
    return null;
  }
  const node = itemOf(context.structure, key);
  return node?.kind === 'file' && context.unknownCallers.has(node.file) ? BADGE : null;
}
