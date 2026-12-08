import { CYCLES_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type {
  CyclesModel,
  CyclesState,
  HeaderFigure,
  HeaderModel,
} from '#src/features/app/AppTypes.ts';
import { headerStats } from '#src/features/app/lib/headerStats.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function testsFigures(state: CyclesState, model: CyclesModel): HeaderFigure[] {
  const action = { type: 'toggleTests' } as const;
  if (state.showTests) {
    return [
      {
        label: CYCLES_TEXTS.testsLabel,
        value: CYCLES_TEXTS.testsShown,
        hint: CYCLES_TEXTS.testsShownHint,
        action,
      },
    ];
  }
  if (model.hiddenWithTests === 0) {
    return [];
  }
  return [
    {
      label: `+${model.hiddenWithTests}`,
      value: CYCLES_TEXTS.withTests,
      hint: CYCLES_TEXTS.withTestsHint,
      action,
    },
  ];
}

export function cyclesHeader(graph: Graph, state: CyclesState, model: CyclesModel): HeaderModel {
  const count = model.cycles.length;
  return {
    stats: headerStats(graph, !state.showTests),
    figures: [
      { label: String(count), value: count > 1 ? 'cycles' : 'cycle' },
      ...testsFigures(state, model),
    ],
  };
}
