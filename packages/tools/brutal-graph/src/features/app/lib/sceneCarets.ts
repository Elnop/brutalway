import { CARET_INSET } from '#src/features/app/configs/AppConfig.ts';
import type { PlacedItem, SceneCaret, SceneContext } from '#src/features/app/AppTypes.ts';
import { itemFlags } from '#src/features/app/lib/itemFlags.ts';
import { itemLabel } from '#src/features/app/lib/itemLabel.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';

export function sceneCarets(context: SceneContext, item: PlacedItem): SceneCaret[] {
  const node = itemOf(context.structure, item.key);
  if (node?.kind !== 'dir' || item.parent === null) {
    return [];
  }
  const label = itemLabel(context.graph, context.structure, item.key);
  const { rect } = item;
  return [
    {
      key: item.key,
      path: node.path,
      open: node.open,
      label: `${node.open ? 'Replier' : 'Ouvrir'} ${label}`,
      x: node.open ? rect.x + 4 : rect.x + rect.w - CARET_INSET,
      y: node.open ? rect.y + 1 : rect.y + 4,
      selected: itemFlags(context, item.key).selected,
    },
  ];
}
