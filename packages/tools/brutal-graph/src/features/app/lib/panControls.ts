import { ZOOM_RANGE } from '#src/features/app/configs/AppConfig.ts';
import type { Insets, LiveView, PanZoomControls, Size } from '#src/features/app/AppTypes.ts';
import { fitView } from '#src/features/app/lib/fitView.ts';
import { showView } from '#src/features/app/lib/showView.ts';
import { zoomAt } from '#src/features/app/lib/zoomAt.ts';

export function panControls(live: LiveView, size: Size, insets: Insets): PanZoomControls {
  return {
    zoomBy: (factor) => {
      const centre = { x: size.w / 2, y: size.h / 2 };
      live.manual = true;
      showView(live, zoomAt(live.view, centre, live.view.zoom * factor), 0);
    },
    fitTo: (target) => {
      live.manual = false;
      showView(live, fitView(target, size, insets, ZOOM_RANGE), 0);
    },
  };
}
