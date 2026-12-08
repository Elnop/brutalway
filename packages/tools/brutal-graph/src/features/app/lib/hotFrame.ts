import { HOT_MAX_SCALE, HOT_MIN_SCALE } from '#src/features/app/AppConfig.ts';
import type { HotDrawing, HotFrame } from '#src/features/app/AppTypes.ts';

export function hotFrame(drawing: HotDrawing): HotFrame {
  const { width, height } = drawing;
  return {
    viewBox: `0 0 ${width} ${height}`,
    style: {
      minWidth: width * HOT_MIN_SCALE,
      minHeight: height * HOT_MIN_SCALE,
      maxWidth: width * HOT_MAX_SCALE,
      maxHeight: height * HOT_MAX_SCALE,
    },
  };
}
