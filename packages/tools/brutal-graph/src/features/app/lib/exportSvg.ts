import type { SvgInput } from '#src/features/app/AppTypes.ts';
import { documentSvg } from '#src/features/app/lib/documentSvg.ts';
import { svgScene } from '#src/features/app/lib/svgScene.ts';

export function exportSvg(input: SvgInput): string {
  const { frame, paints, model } = input;
  return documentSvg({
    title: input.title,
    theme: paints.theme,
    legend: { entries: input.legend, paint: paints.legend },
    frame,
    scene: (defs) => svgScene({ model, paints, scale: frame.scale, window: frame.window, defs }),
  });
}
