import { HOT_EXPORT_SIDES, HOT_TEXTS, HOT_VIEW_ID } from '#src/features/app/AppConfig.ts';
import type { DrawingContent, HotModel, HotState } from '#src/features/app/AppTypes.ts';
import { hotDrawingLegend } from '#src/features/app/lib/hotDrawingLegend.ts';
import { ringLabel } from '#src/features/app/lib/ringLabel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type HotExportInput = { graph: Graph; project: string; state: HotState; model: HotModel };

function withoutExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

function titleOf(project: string, name: string, measure: HotState['measure']): string {
  const trail = `${project} › ${HOT_TEXTS.title}`;
  return name === '' ? trail : `${trail} › ${name} (${HOT_EXPORT_SIDES[measure]})`;
}

export function hotExport(input: HotExportInput): DrawingContent {
  const { graph, project, state, model } = input;
  const name = ringLabel(graph.files[model.centre ?? -1]?.path ?? '').name;
  return {
    title: titleOf(project, name, state.measure),
    naming: { project, view: HOT_VIEW_ID, cwd: '', context: withoutExtension(name) },
    legend: hotDrawingLegend(graph, model),
  };
}
