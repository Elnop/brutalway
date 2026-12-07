import type { FolderBadge, ItemKey, LayerContext } from '#src/features/app/AppTypes.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';

const BADGE_MIN_VALUE = 2;
const BADGE_MIN_SHARE = 0.5;

export function hotFolderBadge(context: LayerContext, key: ItemKey): FolderBadge | null {
  const { max, nodes } = hotValues(context);
  const value = nodes.get(key) ?? 0;
  const shown = value >= BADGE_MIN_VALUE && value >= max * BADGE_MIN_SHARE;
  return shown ? { className: 'bg-badge-hot', text: String(value) } : null;
}
