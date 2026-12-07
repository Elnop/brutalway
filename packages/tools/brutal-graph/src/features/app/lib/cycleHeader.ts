import type { HeaderFigure, LayerContext } from '#src/features/app/AppTypes.ts';
import { visibleCycles } from '#src/features/app/lib/visibleCycles.ts';

const FIGURE_LABEL = 'Cycles';
const FIGURE_HINT = 'Sélectionner le cycle suivant';

function selectedFile(selected: string | null): number | null {
  return selected?.startsWith('f:') === true ? Number(selected.slice(2)) : null;
}

export function cycleHeader(context: LayerContext): HeaderFigure[] {
  const groups = visibleCycles(context);
  if (groups.length === 0) {
    return [];
  }
  const file = selectedFile(context.state.selected);
  const current = groups.findIndex((group) => file !== null && group.includes(file));
  const target = groups[(current + 1) % groups.length]?.[0];
  return [
    {
      label: FIGURE_LABEL,
      value: String(groups.length),
      hint: FIGURE_HINT,
      ...(target === undefined ? {} : { action: { type: 'revealFile', file: target } }),
    },
  ];
}
