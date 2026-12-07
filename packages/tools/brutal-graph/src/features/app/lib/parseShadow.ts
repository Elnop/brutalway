import type { ShadowPaint } from '#src/features/app/AppTypes.ts';

const COLOR = /rgba?\([^)]*\)|#[\da-f]+/iu;
const LENGTHS = /-?[\d.]+(?:px)?/gu;

export function parseShadow(css: string): ShadowPaint | null {
  const color = COLOR.exec(css)?.[0];
  if (color === undefined || color === 'none') {
    return null;
  }
  const [dx, dy, blur] = css.replace(color, '').match(LENGTHS)?.map(Number.parseFloat) ?? [];
  if (dx === undefined || dy === undefined || (blur ?? 0) !== 0) {
    return null;
  }
  return { dx, dy, color };
}
