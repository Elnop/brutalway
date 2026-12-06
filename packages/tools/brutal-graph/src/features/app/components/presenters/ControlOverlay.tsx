import type { ReactElement, RefObject } from 'react';
import type { AppChrome, ViewAction, ZoomState } from '#src/features/app/AppTypes.ts';
import { BudgetBar } from '#src/features/app/components/presenters/BudgetBar.tsx';
import { DepthPicker } from '#src/features/app/components/presenters/DepthPicker.tsx';
import { ZoomBar } from '#src/features/app/components/presenters/ZoomBar.tsx';

type ControlOverlayProps = {
  overlayRef: RefObject<HTMLDivElement | null>;
  chrome: Pick<AppChrome, 'depth' | 'budget' | 'legend'>;
  zoom: ZoomState;
  onAction: (action: ViewAction) => void;
};

export function ControlOverlay({
  overlayRef,
  chrome,
  zoom,
  onAction,
}: ControlOverlayProps): ReactElement {
  return (
    <div ref={overlayRef} className="bg-overlay">
      <div className="bg-overlay-bars">
        {chrome.depth !== null && <DepthPicker bar={chrome.depth} onAction={onAction} />}
        <BudgetBar budget={chrome.budget} onAction={onAction} />
        <ZoomBar zoom={zoom} />
      </div>
      <div role="group" aria-label="Légende" className="bg-legend">
        {chrome.legend.map((entry) => (
          <span key={entry.swatch} className="bg-legend-entry">
            <span aria-hidden="true" className={`bg-swatch bg-legend-swatch ${entry.swatch}`} />
            {entry.label}
          </span>
        ))}
      </div>
    </div>
  );
}
