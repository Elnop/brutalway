import {
  ASPECT,
  ASPECT_TOLERANCE,
  BOX_PAD,
  BOX_TOP,
  COLUMN_GAP,
  HEADER,
  NAME_BASE_WIDTH,
  NAME_CHAR_WIDTH,
  SIZE,
  TARGET_HEIGHTS,
  VGAP,
} from '#src/features/app/configs/AppConfig.ts';
import type {
  Arrangement,
  BoxContent,
  BoxLayout,
  ItemKey,
  OpenDir,
  Size,
  StructNode,
} from '#src/features/app/AppTypes.ts';
import { arrangeColumns } from '#src/features/app/lib/arrangeColumns.ts';
import { rankedChildren } from '#src/features/app/lib/rankedChildren.ts';

function leafSize(node: StructNode): Size {
  return node.kind === 'file' || node.kind === 'ext' ? SIZE[node.kind] : SIZE.dir;
}

function contentOf(node: OpenDir, preds: ReadonlyMap<ItemKey, ItemKey[]>): BoxContent {
  const content: BoxContent = {
    ranked: rankedChildren(node, preds),
    sizes: new Map(),
    boxes: new Map(),
  };
  for (const child of node.children) {
    if (child.kind === 'dir' && child.open) {
      const box = layoutBox(child, preds);
      content.boxes.set(child.key, box);
      content.sizes.set(child.key, { w: box.w, h: box.h });
    } else {
      content.sizes.set(child.key, leafSize(child));
    }
  }
  return content;
}

function bestArrangement(content: BoxContent): Arrangement {
  const sizes = [...content.sizes.values()];
  const area = sizes.reduce((sum, size) => sum + (size.w + COLUMN_GAP) * (size.h + VGAP), 0);
  const base = Math.max(0, ...sizes.map((size) => size.h), Math.sqrt(area / ASPECT));
  return TARGET_HEIGHTS.map((factor) => arrangeColumns(content, base * factor)).reduce(
    (best, next) => (next.miss < best.miss - ASPECT_TOLERANCE ? next : best),
  );
}

function nameWidth(node: OpenDir): number {
  const name = `${node.path.slice(node.path.lastIndexOf('/') + 1)}/`;
  return NAME_BASE_WIDTH + name.length * NAME_CHAR_WIDTH;
}

export function layoutBox(node: OpenDir, preds: ReadonlyMap<ItemKey, ItemKey[]>): BoxLayout {
  const best = bestArrangement(contentOf(node, preds));
  const w = Math.max(best.width + 2 * BOX_PAD, nameWidth(node));
  const offsetX = (w - best.width) / 2;
  const offsetY = HEADER + BOX_TOP;
  return {
    w,
    h: offsetY + best.height + BOX_PAD,
    slots: best.slots.map((slot) => ({ ...slot, x: slot.x + offsetX, y: slot.y + offsetY })),
  };
}
