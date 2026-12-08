import type { ReactElement } from 'react';
import type { LegendEntry } from '#src/features/app/AppTypes.ts';

type LegendBarProps = { legend: LegendEntry[] };

export function LegendBar({ legend }: LegendBarProps): ReactElement {
  return (
    <div role="group" aria-label="Légende" className="bg-legend">
      {legend.map((entry) => (
        <span key={entry.swatch} className="bg-legend-entry">
          <span aria-hidden="true" className={`bg-swatch bg-legend-swatch ${entry.swatch}`} />
          {entry.label}
        </span>
      ))}
    </div>
  );
}
