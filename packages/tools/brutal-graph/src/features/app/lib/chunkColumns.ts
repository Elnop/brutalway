import { VGAP } from '#src/features/app/configs/AppConfig.ts';
import type { Column } from '#src/features/app/AppTypes.ts';

export function chunkColumns<T>(
  items: T[],
  heightOf: (item: T) => number,
  targetHeight: number,
): Array<Column<T>> {
  const columns: Array<Column<T>> = [];
  let current: Column<T> = { items: [], h: -VGAP };
  for (const item of items) {
    const step = heightOf(item) + VGAP;
    if (current.items.length > 0 && current.h + VGAP + step > targetHeight) {
      columns.push(current);
      current = { items: [], h: -VGAP };
    }
    current.items.push(item);
    current.h += step;
  }
  if (current.items.length > 0) {
    columns.push(current);
  }
  return columns;
}
