import { PREVIEW_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { CyclesPreviewModel } from '#src/features/app/AppTypes.ts';
import { cycleEdges } from '#src/features/app/lib/cycleEdges.ts';
import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import { horizontalPair } from '#src/features/app/lib/horizontalPair.ts';
import { plural } from '#src/features/app/lib/plural.ts';
import { ringLayout } from '#src/features/app/lib/ringLayout.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function moreText(count: number): string | null {
  return count === 0 ? null : `+${count} ${count > 1 ? 'autres' : 'autre'}`;
}

export function cyclesPreview(graph: Graph): CyclesPreviewModel {
  const [largest, ...others] = cyclesOf(graph, true);
  if (largest === undefined) {
    return { headline: PREVIEW_TEXTS.none, more: null, drawing: null };
  }
  return {
    headline: plural(others.length + 1, 'cycle', 'cycles'),
    more: moreText(others.length),
    drawing: horizontalPair(ringLayout(largest, cycleEdges(graph, largest))),
  };
}
