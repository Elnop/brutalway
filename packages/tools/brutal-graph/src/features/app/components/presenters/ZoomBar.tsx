import type { ReactElement } from 'react';
import { ZOOM_IN, ZOOM_OUT } from '#src/features/app/configs/AppConfig.ts';
import type { PanZoomControls, ZoomState } from '#src/features/app/AppTypes.ts';

type ZoomBarProps = { zoom: ZoomState };

type ZoomStepProps = { label: string; text: string; factor: number; controls: PanZoomControls };

function ZoomStep({ label, text, factor, controls }: ZoomStepProps): ReactElement {
  return (
    <button
      type="button"
      aria-label={label}
      className="bg-bar-button bg-bar-step"
      onClick={() => controls.zoomBy(factor)}
    >
      {text}
    </button>
  );
}

export function ZoomBar({ zoom }: ZoomBarProps): ReactElement {
  const { controls } = zoom;
  return (
    <div role="group" aria-label="Zoom" className="bg-bar">
      <span className="bg-bar-title">Zoom</span>
      <ZoomStep label="Dézoomer" text="−" factor={ZOOM_OUT} controls={controls} />
      <span className="bg-mono bg-zoom-value" aria-live="polite">
        {zoom.percent}
      </span>
      <ZoomStep label="Zoomer" text="+" factor={ZOOM_IN} controls={controls} />
      {zoom.refocus && (
        <button type="button" className="bg-bar-button" onClick={() => controls.fitTo(zoom.focus)}>
          Recadrer
        </button>
      )}
      <button type="button" className="bg-bar-button" onClick={() => controls.fitTo(zoom.whole)}>
        Tout voir
      </button>
    </div>
  );
}
