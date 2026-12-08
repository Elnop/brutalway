import type { CyclesModel, FindingRow } from '#src/features/app/AppTypes.ts';

export function cyclesRows(model: CyclesModel): FindingRow[] {
  return model.rows.map((row, index) => ({
    position: String(index + 1),
    label: row.label,
    value: `${row.size} ${row.size > 1 ? 'fichiers' : 'fichier'}`,
  }));
}
