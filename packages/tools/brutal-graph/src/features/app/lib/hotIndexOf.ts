import type { HotRow } from '#src/features/app/AppTypes.ts';

export function hotIndexOf(rows: HotRow[], file: number | null): number {
  const index = file === null ? -1 : rows.findIndex((row) => row.file === file);
  return Math.max(index, 0);
}
