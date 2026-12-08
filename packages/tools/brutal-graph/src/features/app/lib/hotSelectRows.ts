import type { FindingRow } from '#src/features/app/AppTypes.ts';

export function hotSelectRows(rows: FindingRow[]): FindingRow[] {
  return rows.map(({ note, ...row }) => ({
    ...row,
    label: note === undefined ? row.label : `${row.label} · ${note}`,
  }));
}
