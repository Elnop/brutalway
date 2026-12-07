import { DEFAULT_BUDGET, DEFAULT_DEPTH } from '#src/features/app/AppConfig.ts';
import type { ItemKey, UrlViewState } from '#src/features/app/AppTypes.ts';
import { serializeBudget } from '#src/features/app/lib/budgetSetting.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function selectedPath(graph: Graph, selected: ItemKey | null): string | null {
  if (selected?.startsWith('f:')) {
    return graph.files[Number(selected.slice(2))]?.path ?? null;
  }
  const folder = selected?.startsWith('d:') ? selected.slice(2) : '';
  return folder === '' ? null : folder;
}

function optional(key: string, values: string[]): FragmentRecord {
  return values.length === 0 ? {} : { [key]: values };
}

function when(condition: boolean, value: string): string[] {
  return condition ? [value] : [];
}

export function serializeSimple(state: UrlViewState, graph: Graph): FragmentRecord {
  const path = selectedPath(graph, state.selected);
  return {
    ...optional('sel', when(path !== null, path ?? '')),
    ...optional('cwd', when(state.cwd !== '', state.cwd)),
    ...optional('open', [...state.expanded]),
    ...optional('shut', [...state.collapsed]),
    ...optional('depth', when(state.depth !== DEFAULT_DEPTH, String(state.depth))),
    ...optional('items', when(state.budget !== DEFAULT_BUDGET, serializeBudget(state.budget))),
    ...optional('tests', when(!state.hideTests, '1')),
    ...optional('inactive', when(state.hideInactive, '1')),
    ...optional('layer', when(state.layer !== null, state.layer ?? '')),
    ...optional('ext', when(state.ext.length > 0, state.ext.join(','))),
  };
}
