import type { ReactElement, RefObject } from 'react';
import type { AppChrome } from '#src/features/app/AppTypes.ts';
import { LegendBar } from '#src/features/app/components/presenters/LegendBar.tsx';

type ControlOverlayProps = {
  overlayRef: RefObject<HTMLDivElement | null>;
  legend: AppChrome['legend'];
};

export function ControlOverlay({ overlayRef, legend }: ControlOverlayProps): ReactElement {
  return (
    <div ref={overlayRef} className="bg-overlay">
      <LegendBar legend={legend} />
    </div>
  );
}
