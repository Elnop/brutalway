import type { ReactElement } from 'react';
import type { FindingRow } from '#src/features/app/AppTypes.ts';

type FindingSelectProps = {
  label: string;
  rows: FindingRow[];
  current: number;
  onPick: (index: number) => void;
};

export function FindingSelect({ label, rows, current, onPick }: FindingSelectProps): ReactElement {
  return (
    <select
      aria-label={label}
      className="bg-find-select"
      value={current}
      onChange={(event) => onPick(Number(event.target.value))}
    >
      {rows.map((row, index) => (
        <option key={row.position} value={index}>
          {`${row.position} · ${row.label} · ${row.value}`}
        </option>
      ))}
    </select>
  );
}
