import type { ExportFrame, SvgInput } from '#src/features/app/AppTypes.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';

const BODY_CLIP = 'bg-body-clip';

function sceneOrigin(frame: ExportFrame): string {
  const { window, scale, body } = frame;
  return `translate(${-window.x * scale} ${body.y - window.y * scale}) scale(${scale})`;
}

function clipMarkup(frame: ExportFrame): string {
  const rect = svgAttributes({ y: frame.body.y, width: frame.body.w, height: frame.body.h });
  return `<clipPath id="${BODY_CLIP}"><rect${rect}/></clipPath>`;
}

export function svgBody(input: SvgInput, scene: string): string {
  const { frame } = input;
  const canvas = svgAttributes({
    y: frame.body.y,
    width: frame.width,
    height: frame.body.h,
    fill: input.paints.theme.canvas,
  });
  const drawing = `<g transform="${sceneOrigin(frame)}">${scene}</g>`;
  return `${clipMarkup(frame)}<rect${canvas}/><g clip-path="url(#${BODY_CLIP})">${drawing}</g>`;
}
