import { HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { HeaderFigure, HeaderModel, HotModel, HotState } from '#src/features/app/AppTypes.ts';
import { headerStats } from '#src/features/app/lib/headerStats.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function testsFigures(graph: Graph, state: HotState): HeaderFigure[] {
  if (!graph.files.some((file) => file.role === 'test')) {
    return [];
  }
  return [
    {
      label: HOT_TEXTS.testsLabel,
      neutral: true,
      value: state.showTests ? HOT_TEXTS.testsShown : HOT_TEXTS.testsHidden,
      hint: state.showTests ? HOT_TEXTS.testsShownHint : HOT_TEXTS.testsHiddenHint,
      action: { type: 'toggleTests' },
    },
  ];
}

export function hotHeader(graph: Graph, state: HotState, model: HotModel): HeaderModel {
  const count = model.rows.length;
  return {
    stats: headerStats(graph, !state.showTests),
    figures: [
      {
        label: String(count),
        value: count > 1 ? HOT_TEXTS.ranked : HOT_TEXTS.rankedOne,
        neutral: true,
      },
      ...testsFigures(graph, state),
    ],
  };
}
