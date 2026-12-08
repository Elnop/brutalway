import { EXT_COLUMN_HEIGHT, SIZE } from '#src/features/app/configs/AppConfig.ts';
import type { Column, ExtNode, Structure, Zones } from '#src/features/app/AppTypes.ts';
import { chunkColumns } from '#src/features/app/lib/chunkColumns.ts';
import { depOrder } from '#src/features/app/lib/depOrder.ts';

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

function outsideColumns(structure: Structure, height: number): Pick<Zones, 'left' | 'right'> {
  const sorted = structure.ext.toSorted((left, right) => left.group.localeCompare(right.group));
  return { left: sideColumns(sorted, 'in', height), right: sideColumns(sorted, 'out', height) };
}

export function zonesOf(structure: Structure, boxHeight: number): Zones {
  const outside = outsideColumns(structure, boxHeight);
  const height = Math.max(
    boxHeight,
    ...[...outside.left, ...outside.right].map((column) => column.h),
  );
  const deps = chunkColumns(
    structure.deps.toSorted(depOrder),
    () => SIZE.dep.h,
    Math.max(height, EXT_COLUMN_HEIGHT),
  );
  return { ...outside, deps, height, tallest: Math.max(height, ...deps.map((column) => column.h)) };
}
