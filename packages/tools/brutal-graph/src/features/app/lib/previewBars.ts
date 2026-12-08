import type { PreviewBar } from '#src/features/app/AppTypes.ts';

type Row = { label: string; value: number };

export function previewBars(rows: Row[]): PreviewBar[] {
  const largest = Math.max(...rows.map((row) => row.value));
  return rows.map((row) => ({ ...row, share: row.value / largest }));
}
