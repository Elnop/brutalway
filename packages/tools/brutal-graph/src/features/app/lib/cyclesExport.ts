import { CYCLES_TEXTS, CYCLES_VIEW_ID } from '#src/features/app/configs/AppConfig.ts';
import type { CyclesModel, DrawingContent } from '#src/features/app/AppTypes.ts';
import { cyclesLegend } from '#src/features/app/lib/cyclesLegend.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesExport(graph: Graph, project: string, model: CyclesModel): DrawingContent {
  return {
    title: `${project} › ${CYCLES_TEXTS.title} ${model.position}`,
    naming: { project, view: CYCLES_VIEW_ID, cwd: '', context: String(model.index + 1) },
    legend: cyclesLegend(graph, model),
  };
}
