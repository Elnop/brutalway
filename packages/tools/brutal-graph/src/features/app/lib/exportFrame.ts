import {
  EXPORT_MARGIN,
  EXPORT_MIN_WIDTH,
  EXPORT_TITLE_HEIGHT,
} from '#src/features/app/configs/AppConfig.ts';
import type {
  ExportFrame,
  ExportFraming,
  LegendMeasure,
  Rect,
  Size,
  View,
} from '#src/features/app/AppTypes.ts';
import { legendLayout } from '#src/features/app/lib/legendLayout.ts';

type FrameInput = {
  framing: ExportFraming;
  view: View;
  viewport: Size;
  bounds: Rect;
  legend: LegendMeasure[];
};

type SceneWindow = { window: Rect; scale: number };

function visibleWindow(view: View, viewport: Size): SceneWindow {
  return {
    window: {
      x: -view.panX / view.zoom,
      y: -view.panY / view.zoom,
      w: viewport.w / view.zoom,
      h: viewport.h / view.zoom,
    },
    scale: view.zoom,
  };
}

function wholeWindow(bounds: Rect): SceneWindow {
  return {
    window: {
      x: bounds.x - EXPORT_MARGIN,
      y: bounds.y - EXPORT_MARGIN,
      w: bounds.w + 2 * EXPORT_MARGIN,
      h: bounds.h + 2 * EXPORT_MARGIN,
    },
    scale: 1,
  };
}

function windowOf(input: FrameInput): SceneWindow {
  return input.framing === 'view'
    ? visibleWindow(input.view, input.viewport)
    : wholeWindow(input.bounds);
}

export function exportFrame(input: FrameInput): ExportFrame {
  const framed = windowOf(input);
  const body = {
    x: 0,
    y: EXPORT_TITLE_HEIGHT,
    w: framed.window.w * framed.scale,
    h: framed.window.h * framed.scale,
  };
  const width = Math.max(body.w, EXPORT_MIN_WIDTH);
  const legend = legendLayout(input.legend, width);
  const legendTop = body.y + body.h;
  return { ...framed, width, height: legendTop + legend.height, body, legendTop, legend };
}
