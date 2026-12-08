import type { DocumentInput, SvgDefs } from '#src/features/app/AppTypes.ts';
import { defsMarkup } from '#src/features/app/lib/defsMarkup.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { svgBody } from '#src/features/app/lib/svgBody.ts';
import { newSvgDefs } from '#src/features/app/lib/svgDefs.ts';
import { svgLegend } from '#src/features/app/lib/svgLegend.ts';
import { svgTitle } from '#src/features/app/lib/svgTitle.ts';
import { xmlEscape } from '#src/features/app/lib/xmlEscape.ts';

function contentMarkup(input: DocumentInput, defs: SvgDefs): string {
  const { frame, theme } = input;
  const body = svgBody({ frame, canvas: theme.canvas }, input.scene(defs));
  const title = svgTitle({ text: input.title, width: frame.width, theme });
  const bands = svgLegend({ ...input.legend, frame }, defs);
  return `${title}${body}${bands}`;
}

function rootAttributes(input: DocumentInput): string {
  const { width, height } = input.frame;
  return svgAttributes({
    xmlns: 'http://www.w3.org/2000/svg',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    'font-family': input.theme.sansFamily,
  });
}

export function documentSvg(input: DocumentInput): string {
  const defs = newSvgDefs();
  const content = contentMarkup(input, defs);
  const head = `<title>${xmlEscape(input.title)}</title><defs>${defsMarkup(defs)}</defs>`;
  return `<svg${rootAttributes(input)}>${head}${content}</svg>`;
}
