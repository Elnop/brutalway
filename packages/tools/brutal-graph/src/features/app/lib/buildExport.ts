import type {
  ExportDocument,
  ExportFrame,
  ExportInput,
  PaintDom,
  ScenePaints,
} from '#src/features/app/AppTypes.ts';
import { exportBounds } from '#src/features/app/lib/exportBounds.ts';
import { exportFrame } from '#src/features/app/lib/exportFrame.ts';
import { exportSvg } from '#src/features/app/lib/exportSvg.ts';
import { exportTitle } from '#src/features/app/lib/exportTitle.ts';
import { legendMeasures } from '#src/features/app/lib/legendMeasures.ts';
import { readScenePaints } from '#src/features/app/lib/readScenePaints.ts';

function frameOf<E>(input: ExportInput<E>, paints: ScenePaints): ExportFrame {
  return exportFrame({
    framing: input.framing,
    view: input.source.view,
    viewport: input.source.viewport,
    bounds: exportBounds(input.source.model),
    legend: legendMeasures(input.source.legend, paints.legend),
  });
}

export function buildExport<E>(dom: PaintDom<E>, input: ExportInput<E>): ExportDocument {
  const { source } = input;
  const paints = readScenePaints(dom, source.section, source.model);
  const title = exportTitle(input.crumbs, input.context);
  const frame = frameOf(input, paints);
  const svg = exportSvg({ title, paints, frame, model: source.model, legend: source.legend });
  return { title, frame, svg };
}
