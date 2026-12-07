import type { LayerContext, LayerControl } from '#src/features/app/AppTypes.ts';
import { cycleOnlyAction, cycleOnlyEnabled } from '#src/features/app/lib/cycleOnly.ts';
import { isInside } from '#src/features/app/lib/isInside.ts';
import { visibleCycles } from '#src/features/app/lib/visibleCycles.ts';

function keepsSelection(context: LayerContext, cycles: number[][]): boolean {
  const { selected } = context.state;
  const files = cycles.flat();
  if (selected?.startsWith('f:') === true) {
    return files.includes(Number(selected.slice(2)));
  }
  const folder = selected?.slice(2) ?? '';
  return files.some((file) => isInside(folder, context.graph.files[file]?.path ?? ''));
}

export function cycleControls(context: LayerContext): LayerControl[] {
  const cycles = visibleCycles(context);
  if (cycles.length === 0) {
    return [];
  }
  const checked = cycleOnlyEnabled(context.layerState);
  const clear = !checked && context.state.selected !== null && !keepsSelection(context, cycles);
  return [
    {
      id: 'only',
      label: 'Seulement les fichiers en cycle',
      hint: 'Masque les fichiers qui ne sont dans aucun cycle',
      checked,
      action: cycleOnlyAction(!checked, clear),
    },
  ];
}
