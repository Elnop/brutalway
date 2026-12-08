import {
  PNG_MAX_PIXELS,
  PNG_MAX_SIDE,
  PNG_SCALE,
  PNG_TOO_LARGE,
} from '#src/features/app/configs/AppConfig.ts';
import type { ExportFrame, PngSize } from '#src/features/app/AppTypes.ts';

export function pngSize(frame: Pick<ExportFrame, 'width' | 'height'>, scale = PNG_SCALE): PngSize {
  const width = Math.ceil(frame.width * scale);
  const height = Math.ceil(frame.height * scale);
  const tooLarge = Math.max(width, height) > PNG_MAX_SIDE || width * height > PNG_MAX_PIXELS;
  return tooLarge ? { fits: false, message: PNG_TOO_LARGE } : { fits: true, width, height };
}
