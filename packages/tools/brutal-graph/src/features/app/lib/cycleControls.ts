import type { LayerContext, LayerControl } from '#src/features/app/AppTypes.ts';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';
import { cycleOnlyAction, cycleOnlyEnabled } from '#src/features/app/lib/cycleOnly.ts';

function selectionLeavesCycles(context: LayerContext): boolean {
  const { selected } = context.state;
  if (selected === null) {
    return false;
  }
  const inCycle =
    selected.startsWith('f:') && cycleGroups(context.graph).groupOf.has(Number(selected.slice(2)));
  return !inCycle;
}

export function cycleControls(context: LayerContext): LayerControl[] {
  if (cycleGroups(context.graph).groups.length === 0) {
    return [];
  }
  const checked = cycleOnlyEnabled(context.layerState);
  return [
    {
      id: 'only',
      label: 'Seulement les fichiers en cycle',
      hint: 'Masque les fichiers qui ne sont dans aucun cycle',
      checked,
      action: cycleOnlyAction(!checked, !checked && selectionLeavesCycles(context)),
    },
  ];
}
