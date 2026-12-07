import type { View } from '#src/features/app/AppTypes.ts';

const MATRIX = /^matrix\(\s*([^,\s]+),[^,]*,[^,]*,[^,]*,\s*([^,\s]+),\s*([^,\s)]+)\s*\)$/u;

export function parseStageMatrix(css: string): View | null {
  const match = MATRIX.exec(css.trim());
  const [zoom, panX, panY] = (match?.slice(1) ?? []).map(Number.parseFloat);
  const complete = zoom !== undefined && panX !== undefined && panY !== undefined;
  return complete && [zoom, panX, panY].every(Number.isFinite) ? { zoom, panX, panY } : null;
}
