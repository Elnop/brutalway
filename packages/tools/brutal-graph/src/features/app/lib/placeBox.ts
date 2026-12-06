import type {
  BoxLayout,
  ItemKey,
  PlacedItem,
  Rect,
  StructNode,
} from '#src/features/app/AppTypes.ts';

type Placement = { node: StructNode; rect: Rect; depth: number; parent: ItemKey | null };

function placedOf(placement: Placement): PlacedItem {
  const { node, rect, depth, parent } = placement;
  return {
    key: node.key,
    rect,
    depth,
    kind: node.kind,
    open: node.kind === 'dir' && node.open,
    parent,
  };
}

export function placeBox(placement: Placement, box: BoxLayout, out: PlacedItem[]): void {
  out.push(placedOf(placement));
  for (const slot of box.slots) {
    const child: Placement = {
      node: slot.node,
      rect: { x: placement.rect.x + slot.x, y: placement.rect.y + slot.y, ...slot.size },
      depth: placement.depth + 1,
      parent: placement.node.key,
    };
    if (slot.box === null) {
      out.push(placedOf(child));
    } else {
      placeBox(child, slot.box, out);
    }
  }
}
