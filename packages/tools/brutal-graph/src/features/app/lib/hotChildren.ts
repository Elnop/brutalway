import {
  HOT_FRAME_HEADER,
  HOT_FRAME_PAD,
  HOT_ROW_GAP,
} from '#src/features/app/configs/AppConfig.ts';
import type { HotBox } from '#src/features/app/AppTypes.ts';
import { boxHeight } from '#src/features/app/lib/hotSize.ts';

export function hotChildren(parent: HotBox): HotBox[] {
  const { box } = parent;
  if (box.kind !== 'open') {
    return [];
  }
  let y = parent.y + HOT_FRAME_HEADER + HOT_ROW_GAP;
  return box.children.map((child) => {
    const h = boxHeight(child);
    const x = parent.x + HOT_FRAME_PAD;
    const placed = { ...parent, box: child, x, y, w: parent.w - 2 * HOT_FRAME_PAD, h };
    y += h + HOT_ROW_GAP;
    return placed;
  });
}
