import { DEFAULT_BUDGET, DEFAULT_DEPTH, EXTERNAL_KINDS } from '#src/features/app/AppConfig.ts';
import type { ItemKey, LayerScope, UrlViewState } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { canonicalKinds } from '#src/features/app/lib/canonicalKinds.ts';
import { externalIdOf } from '#src/features/app/lib/depKey.ts';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { serializeLayerOptions } from '#src/features/app/lib/layerOptionsRecord.ts';
import { serializeBudget } from '#src/features/app/lib/budgetSetting.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function selectedPath(graph: Graph, selected: ItemKey | null): string | null {
  if (selected?.startsWith('f:')) {
    return graph.files[Number(selected.slice(2))]?.path ?? null;
  }
  const folder = selected?.startsWith('d:') ? selected.slice(2) : '';
  return folder === '' ? null : folder;
}

function shownKinds(kinds: readonly string[]): string[] {
  const known = canonicalKinds(kinds);
  const everything = known.length === EXTERNAL_KINDS.length;
  return known.length === 0 ? [] : [everything ? 'all' : known.join(',')];
}

function optional(key: string, values: string[]): FragmentRecord {
  return values.length === 0 ? {} : { [key]: values };
}

function when(condition: boolean, value: string): string[] {
  return condition ? [value] : [];
}

export function serializeSimple(
  state: UrlViewState,
  graph: Graph,
  scope: LayerScope,
): FragmentRecord {
  const path = selectedPath(graph, state.selected);
  const external = externalIdOf(state.selected);
  const targetPath =
    state.selected?.startsWith('f:') === true ? selectedPath(graph, state.target) : null;
  const layer = activeLayer(scope.layers, scope.view, state.layer);
  return {
    ...optional('sel', when(path !== null, path ?? '')),
    ...optional('selx', when(external !== null, external ?? '')),
    ...optional('to', when(targetPath !== null, targetPath ?? '')),
    ...optional('cwd', when(state.cwd !== '', state.cwd)),
    ...optional('open', [...state.expanded]),
    ...optional('shut', [...state.collapsed]),
    ...optional('depth', when(state.depth !== DEFAULT_DEPTH, String(state.depth))),
    ...optional('items', when(state.budget !== DEFAULT_BUDGET, serializeBudget(state.budget))),
    ...optional('tests', when(!state.hideTests, '1')),
    ...optional('inactive', when(state.hideInactive, '1')),
    ...optional('layer', when(layer !== null, layer?.id ?? '')),
    ...serializeLayerOptions(state.layerState, layer),
    ...optional('ext', shownKinds(state.ext)),
  };
}
