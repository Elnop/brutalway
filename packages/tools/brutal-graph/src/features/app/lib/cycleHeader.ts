import type { HeaderFigure, LayerContext } from '#src/features/app/AppTypes.ts';
import { selectedFileOf } from '#src/features/app/lib/nextAround.ts';
import { visibleCycles } from '#src/features/app/lib/visibleCycles.ts';
import { cyclesViewLink, isSimpleView } from '#src/features/app/lib/viewLinks.ts';

const FIGURE_LABEL = 'Cycles';
const NEXT_HINT = 'Sélectionner le cycle suivant';
const OPEN_HINT = 'Ouvrir la vue Cycles';

function nextCycleAction(groups: number[][], selected: string | null): HeaderFigure['action'] {
  const file = selectedFileOf(selected);
  const current = groups.findIndex((group) => file !== null && group.includes(file));
  const target = groups[(current + 1) % groups.length]?.[0];
  return target === undefined ? undefined : { type: 'revealFile', file: target };
}

export function cycleHeader(context: LayerContext): HeaderFigure[] {
  const groups = visibleCycles(context);
  if (groups.length === 0) {
    return [];
  }
  const value = String(groups.length);
  if (isSimpleView(context)) {
    const href = cyclesViewLink(context.state.hideTests);
    return [{ label: FIGURE_LABEL, value, hint: OPEN_HINT, href }];
  }
  const action = nextCycleAction(groups, context.state.selected);
  return [
    { label: FIGURE_LABEL, value, hint: NEXT_HINT, ...(action === undefined ? {} : { action }) },
  ];
}
