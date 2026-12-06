import type { ReactElement, RefObject } from 'react';
import type { DepthBar, LegendEntry, ViewAction, ZoomState } from '#src/features/app/AppTypes.ts';
import { DepthPicker } from '#src/features/app/components/presenters/DepthPicker.tsx';
import { ZoomBar } from '#src/features/app/components/presenters/ZoomBar.tsx';

type ControlOverlayProps = {
  overlayRef: RefObject<HTMLDivElement | null>;
  depth: DepthBar | null;
  zoom: ZoomState;
  legend: LegendEntry[];
  onAction: (action: ViewAction) => void;
};

export function ControlOverlay({
  overlayRef,
  depth,
  zoom,
  legend,
  onAction,
}: ControlOverlayProps): ReactElement {
  return (
    <div ref={overlayRef} className="bg-overlay">
      <div className="bg-overlay-bars">
        {depth !== null && <DepthPicker bar={depth} onAction={onAction} />}
        <ZoomBar zoom={zoom} />
      </div>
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
