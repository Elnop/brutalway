import type { ReactElement, RefObject } from 'react';
import type { AppChrome } from '#src/features/app/AppTypes.ts';

type ControlOverlayProps = {
  overlayRef: RefObject<HTMLDivElement | null>;
  legend: AppChrome['legend'];
};

export function ControlOverlay({ overlayRef, legend }: ControlOverlayProps): ReactElement {
  return (
    <div ref={overlayRef} className="bg-overlay">
      <div role="group" aria-label="Légende" className="bg-legend">
        {legend.map((entry) => (
          <span key={entry.swatch} className="bg-legend-entry">
            <span aria-hidden="true" className={`bg-swatch bg-legend-swatch ${entry.swatch}`} />
            {entry.label}
          </span>
        ))}
      </div>
    </div>
  );
}
