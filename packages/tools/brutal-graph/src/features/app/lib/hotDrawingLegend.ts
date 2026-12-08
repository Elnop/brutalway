import { HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { HotModel, LegendEntry, SideBox } from '#src/features/app/AppTypes.ts';
import { hotDrawnFiles } from '#src/features/app/lib/hotDrawnFiles.ts';
import { isTypeBox } from '#src/features/app/lib/isTypeBox.ts';
import { roleLegend } from '#src/features/app/lib/roleLegend.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const WIDTH_ENTRY: LegendEntry = { label: HOT_TEXTS.edgeWidth, swatch: 'bg-swatch-hot-edge' };

const TYPE_ENTRY: LegendEntry = { label: HOT_TEXTS.typeBorder, swatch: 'bg-swatch-ring-dashed' };

function hasTypeBox(box: SideBox): boolean {
  return box.kind === 'open' ? box.children.some(hasTypeBox) : isTypeBox(box);
}

export function hotDrawingLegend(graph: Graph, model: HotModel): LegendEntry[] {
  const typed = [...model.left, ...model.right].some(hasTypeBox);
  return [...roleLegend(graph, hotDrawnFiles(model)), WIDTH_ENTRY, ...(typed ? [TYPE_ENTRY] : [])];
}
