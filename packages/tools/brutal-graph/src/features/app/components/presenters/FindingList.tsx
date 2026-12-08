import type { ReactElement } from 'react';
import type { FindingRow } from '#src/features/app/AppTypes.ts';

type FindingListProps = {
  label: string;
  rows: FindingRow[];
  current: number;
  onPick: (index: number) => void;
};

export function FindingList({ label, rows, current, onPick }: FindingListProps): ReactElement {
  return (
    <nav aria-label={label} className="bg-find-list">
      <ol className="bg-find-rows">
        {rows.map((row, index) => (
          <li key={row.position}>
            <button
              type="button"
              aria-current={index === current ? 'true' : undefined}
              className={`bg-find-row${index === current ? ' bg-find-current' : ''}`}
              onClick={() => onPick(index)}
            >
              <span className="bg-find-position bg-mono">{row.position}</span>
              <span className="bg-find-label bg-mono">{row.label}</span>
              <span className="bg-find-value">{row.value}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
