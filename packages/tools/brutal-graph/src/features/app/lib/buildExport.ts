import { EXPORT_LEGEND_CHAR } from '#src/features/app/AppConfig.ts';
import type {
  ExportDocument,
  ExportFrame,
  ExportInput,
  LegendMeasure,
  PaintDom,
  ScenePaints,
} from '#src/features/app/AppTypes.ts';
import { exportBounds } from '#src/features/app/lib/exportBounds.ts';
import { exportFrame } from '#src/features/app/lib/exportFrame.ts';
import { exportSvg } from '#src/features/app/lib/exportSvg.ts';
import { exportTitle } from '#src/features/app/lib/exportTitle.ts';
import { readScenePaints } from '#src/features/app/lib/readScenePaints.ts';

function legendMeasures<E>(input: ExportInput<E>, paints: ScenePaints): LegendMeasure[] {
  return input.source.legend.map((entry, index) => ({
    labelWidth: paints.legend.labelWidths[index] ?? entry.label.length * EXPORT_LEGEND_CHAR,
    swatchWidth: paints.legend.swatches[index]?.w ?? 0,
  }));
}

function frameOf<E>(input: ExportInput<E>, paints: ScenePaints): ExportFrame {
  return exportFrame({
    framing: input.framing,
    view: input.source.view,
    viewport: input.source.viewport,
    bounds: exportBounds(input.source.model),
    legend: legendMeasures(input, paints),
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
