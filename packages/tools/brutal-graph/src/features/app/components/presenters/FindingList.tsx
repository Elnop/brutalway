import type { ReactElement, ReactNode } from 'react';
import type { FindingRow } from '#src/features/app/AppTypes.ts';

type FindingListProps = {
  label: string;
  rows: FindingRow[];
  current: number;
  onPick: (index: number) => void;
  after?: ReactNode;
};

type FindingRowViewProps = { row: FindingRow; active: boolean; onPick: () => void };

function FindingRowView({ row, active, onPick }: FindingRowViewProps): ReactElement {
  return (
    <button
      type="button"
      aria-current={active ? 'true' : undefined}
      className={`bg-find-row${active ? ' bg-find-current' : ''}`}
      onClick={onPick}
    >
      <span className="bg-find-position bg-mono">{row.position}</span>
      <span className="bg-find-text">
        <span className="bg-find-label bg-mono">{row.label}</span>
        {row.note !== undefined && <span className="bg-find-note bg-mono">{row.note}</span>}
      </span>
      <span className="bg-find-value">{row.value}</span>
    </button>
  );
}

export function FindingList({
  label,
  rows,
  current,
  onPick,
  after,
}: FindingListProps): ReactElement {
  return (
    <nav aria-label={label} className="bg-find-list">
      <ol className="bg-find-rows">
        {rows.map((row, index) => (
          <li key={row.position}>
            <FindingRowView row={row} active={index === current} onPick={() => onPick(index)} />
          </li>
        ))}
      </ol>
      {after}
    </nav>
  );
}
