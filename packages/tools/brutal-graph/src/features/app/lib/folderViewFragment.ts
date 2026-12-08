import { serializeSimple } from '#src/features/app/lib/serializeSimple.ts';
import { initialViewState } from '#src/features/app/lib/viewReducer.ts';
import { DEFAULT_BUDGET, LAYERS } from '#src/features/app/AppConfig.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function folderViewFragment(
  graph: Graph,
  file: number,
  layer: 'cycles' | 'hot',
  showTests: boolean,
): string {
  const state = {
    ...initialViewState(),
    selected: `f:${file}`,
    budget: DEFAULT_BUDGET,
    hideTests: !showTests,
    layer,
  };
  return formatFragment(
    'simple',
    serializeSimple(state, graph, { view: 'simple', layers: LAYERS }),
  );
}
