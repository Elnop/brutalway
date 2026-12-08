import type { ReactElement } from 'react';
import type { PreviewBar } from '#src/features/app/AppTypes.ts';

type PreviewBarsProps = { rows: PreviewBar[] };

export function PreviewBars({ rows }: PreviewBarsProps): ReactElement | null {
  if (rows.length === 0) {
    return null;
  }
  return (
    <span className="bg-bars">
      {rows.map((row) => (
        <span key={row.label} className="bg-bar-row">
          <span className="bg-bar-label bg-mono bg-ellipsis">{row.label}</span>
          <span className="bg-bar-track">
            <span className="bg-bar-fill" style={{ width: `${row.share * 100}%` }} />
          </span>
          <span className="bg-bar-value bg-mono">{row.value}</span>
        </span>
      ))}
    </span>
  );
}
