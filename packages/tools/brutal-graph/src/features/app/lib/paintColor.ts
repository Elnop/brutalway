import type { PaintDom } from '#src/features/app/AppTypes.ts';

const INVISIBLE = 'none';

export function paintColor<E>(dom: PaintDom<E>, css: string): string | null {
  const color = dom.color(css);
  return color === INVISIBLE ? null : color;
}

export function inkColor<E>(dom: PaintDom<E>, css: string): string {
  return paintColor(dom, css) ?? INVISIBLE;
}
