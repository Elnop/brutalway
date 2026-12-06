import {
  COLUMN_GAP,
  EXT_COLUMN_HEIGHT,
  HGAP,
  PAD,
  SIZE,
  VGAP,
} from '#src/features/app/AppConfig.ts';
import type {
  Column,
  ExtNode,
  PlacedItem,
  Scene,
  Size,
  Structure,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { chunkColumns } from '#src/features/app/lib/chunkColumns.ts';
import { layoutBox } from '#src/features/app/lib/layoutBox.ts';
import { liftEdges } from '#src/features/app/lib/liftEdges.ts';
import { lineageOf } from '#src/features/app/lib/lineageOf.ts';
import { placeBox } from '#src/features/app/lib/placeBox.ts';

type ExtColumns = { left: Array<Column<ExtNode>>; right: Array<Column<ExtNode>> };

function sideColumns(
  sorted: ExtNode[],
  side: ExtNode['side'],
  height: number,
): Array<Column<ExtNode>> {
  return chunkColumns(
    sorted.filter((item) => item.side === side),
    () => SIZE.ext.h,
    Math.max(height, EXT_COLUMN_HEIGHT),
  );
}

function extColumns(structure: Structure, height: number): ExtColumns {
  const sorted = structure.ext.toSorted((left, right) => left.group.localeCompare(right.group));
  return { left: sideColumns(sorted, 'in', height), right: sideColumns(sorted, 'out', height) };
}

function putColumns(
  columns: Array<Column<ExtNode>>,
  x: number,
  height: number,
  out: PlacedItem[],
): number {
  let left = x;
  for (const column of columns) {
    let y = PAD + (height - column.h) / 2;
    for (const item of column.items) {
      const rect = { x: left, y, ...SIZE.ext };
      out.push({ key: item.key, rect, depth: 0, kind: 'ext', open: false, parent: null });
      y += SIZE.ext.h + VGAP;
    }
    left += SIZE.ext.w + COLUMN_GAP;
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

export function layoutBoxes(structure: Structure, edges: VisibleEdge[]): Scene {
  const box = layoutBox(structure.root, liftEdges(lineageOf(structure.root), edges));
  const columns = extColumns(structure, box.h);
  const height = Math.max(box.h, ...[...columns.left, ...columns.right].map((column) => column.h));
  const items: PlacedItem[] = [];
  let x = putColumns(columns.left, PAD, height, items);
  x += columns.left.length > 0 ? HGAP : 0;
  placeBox(
    {
      node: structure.root,
      rect: { x, y: PAD + (height - box.h) / 2, w: box.w, h: box.h },
      depth: 0,
      parent: null,
    },
    box,
    items,
  );
  x += box.w + (columns.right.length > 0 ? HGAP : 0);
  x = putColumns(columns.right, x, height, items);
  return sceneOf(items, { w: x + PAD, h: height + 2 * PAD });
}
