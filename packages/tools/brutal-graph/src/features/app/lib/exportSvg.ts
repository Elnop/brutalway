import type { SvgDefs, SvgInput } from '#src/features/app/AppTypes.ts';
import { defsMarkup } from '#src/features/app/lib/defsMarkup.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { svgBody } from '#src/features/app/lib/svgBody.ts';
import { newSvgDefs } from '#src/features/app/lib/svgDefs.ts';
import { svgLegend } from '#src/features/app/lib/svgLegend.ts';
import { svgScene } from '#src/features/app/lib/svgScene.ts';
import { svgTitle } from '#src/features/app/lib/svgTitle.ts';
import { xmlEscape } from '#src/features/app/lib/xmlEscape.ts';

function contentMarkup(input: SvgInput, defs: SvgDefs): string {
  const { frame, paints } = input;
  const scene = svgScene({
    model: input.model,
    paints,
    scale: frame.scale,
    window: frame.window,
    defs,
  });
  const title = svgTitle({ text: input.title, width: frame.width, theme: paints.theme });
  const legend = svgLegend({ entries: input.legend, paint: paints.legend, frame }, defs);
  return `${title}${svgBody(input, scene)}${legend}`;
}

function rootAttributes(input: SvgInput): string {
  const { width, height } = input.frame;
  return svgAttributes({
    xmlns: 'http://www.w3.org/2000/svg',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    'font-family': input.paints.theme.sansFamily,
  });
}

export function exportSvg(input: SvgInput): string {
  const defs = newSvgDefs();
  const content = contentMarkup(input, defs);
  const head = `<title>${xmlEscape(input.title)}</title><defs>${defsMarkup(defs)}</defs>`;
  return `<svg${rootAttributes(input)}>${head}${content}</svg>`;
}
