import { DOT_MIN, DOT_STEP } from '#src/features/app/AppConfig.ts';

export function dotSize(zoom: number): number {
  let size = DOT_STEP * zoom;
  while (size < DOT_MIN) {
    size *= 2;
  }
  return size;
}
