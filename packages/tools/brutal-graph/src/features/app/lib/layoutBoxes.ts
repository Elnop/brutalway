import { COLUMN_GAP, HGAP, PAD, SIZE, VGAP } from '#src/features/app/configs/AppConfig.ts';
import type {
  BoxLayout,
  Column,
  DepNode,
  ExtNode,
  PlacedItem,
  Scene,
  Size,
  Structure,
  VisibleEdge,
  Zones,
} from '#src/features/app/AppTypes.ts';
import { layoutBox } from '#src/features/app/lib/layoutBox.ts';
import { liftEdges } from '#src/features/app/lib/liftEdges.ts';
import { lineageOf } from '#src/features/app/lib/lineageOf.ts';
import { placeBox } from '#src/features/app/lib/placeBox.ts';
import { zonesOf } from '#src/features/app/lib/zonesOf.ts';

type ColumnNode = ExtNode | DepNode;

type Folders = { structure: Structure; box: BoxLayout; zones: Zones };

function putColumns(
  columns: Array<Column<ColumnNode>>,
  x: number,
  height: number,
  out: PlacedItem[],
): number {
  let left = x;
  for (const column of columns) {
    let y = PAD + Math.max(0, (height - column.h) / 2);
    for (const item of column.items) {
      const rect = { x: left, y, ...SIZE[item.kind] };
      out.push({ key: item.key, rect, depth: 0, kind: item.kind, open: false, parent: null });
      y += SIZE[item.kind].h + VGAP;
    }
    left += Math.max(...column.items.map((item) => SIZE[item.kind].w)) + COLUMN_GAP;
  }
  return columns.length > 0 ? left - COLUMN_GAP : left;
}

function sceneOf(items: PlacedItem[], size: Size): Scene {
  return {
    items,
    byKey: new Map(items.map((item) => [item.key, item])),
    width: size.w,
    height: size.h,
  };
}

function putBeyond(zones: Zones, x: number, items: PlacedItem[]): number {
  const right = putColumns(zones.right, x, zones.height, items);
  return putColumns(zones.deps, right + (zones.deps.length > 0 ? HGAP : 0), zones.height, items);
}

function putFolders(parts: Folders, items: PlacedItem[]): number {
  const { structure, box, zones } = parts;
  const x = putColumns(zones.left, PAD, zones.height, items) + (zones.left.length > 0 ? HGAP : 0);
  const rect = { x, y: PAD + (zones.height - box.h) / 2, w: box.w, h: box.h };
  placeBox({ node: structure.root, rect, depth: 0, parent: null }, box, items);
  return x + box.w + (zones.right.length > 0 ? HGAP : 0);
}

export function layoutBoxes(structure: Structure, edges: VisibleEdge[]): Scene {
  const box = layoutBox(structure.root, liftEdges(lineageOf(structure.root), edges));
  const zones = zonesOf(structure, box.h);
  const items: PlacedItem[] = [];
  const end = putBeyond(zones, putFolders({ structure, box, zones }, items), items);
  return sceneOf(items, { w: end + PAD, h: zones.tallest + 2 * PAD });
}
