import type { PaintDom, ThemePaint } from '#src/features/app/AppTypes.ts';
import { inkColor } from '#src/features/app/lib/paintColor.ts';

function themeColor<E>(
  dom: PaintDom<E>,
  element: E | undefined,
  fallback: E,
  name: string,
): string {
  return inkColor(dom, dom.style(element ?? fallback, name));
}

export function readTheme<E>(dom: PaintDom<E>, section: E, canvasSelector: string): ThemePaint {
  const canvas = dom.all(section, canvasSelector)[0];
  const legend = dom.all(section, '.bg-legend')[0];
  return {
    canvas: themeColor(dom, canvas, section, 'background-color'),
    chrome: themeColor(dom, section, section, 'background-color'),
    rule: themeColor(dom, legend, section, 'border-top-color'),
    ink: themeColor(dom, section, section, 'color'),
    sansFamily: dom.style(section, 'font-family'),
  };
}
