import type { LayerScope, UrlViewState, ViewCodec } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { entry } from '#src/features/app/lib/fragmentValue.ts';
import { knownFolders } from '#src/features/app/lib/knownFolders.ts';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { parseLayerOptions } from '#src/features/app/lib/layerOptionsRecord.ts';
import { parseDecor } from '#src/features/app/lib/parseDecor.ts';
import { parsePlace } from '#src/features/app/lib/parsePlace.ts';
import { parseSettings } from '#src/features/app/lib/parseSettings.ts';
import { serializeSimple } from '#src/features/app/lib/serializeSimple.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const KNOWN_KEYS = new Set([
  'sel',
  'to',
  'cwd',
  'open',
  'shut',
  'depth',
  'items',
  'tests',
  'inactive',
  'layer',
  'ext',
]);

function unknownEntries(record: FragmentRecord, claimed: string[]): string[] {
  return Object.entries(record)
    .filter(([key]) => !KNOWN_KEYS.has(key) && !claimed.includes(key))
    .flatMap(([key, values]) => values.map((value) => entry(key, value)));
}

function parseSimple(
  record: FragmentRecord,
  graph: Graph,
  scope: LayerScope,
): { state: UrlViewState; ignored: string[] } {
  const place = parsePlace(record, graph, knownFolders(graph));
  const settings = parseSettings(record);
  const decor = parseDecor(record, scope);
  const options = parseLayerOptions(
    record,
    activeLayer(scope.layers, scope.view, decor.patch.layer),
  );
  return {
    state: { ...place.patch, ...settings.patch, ...decor.patch, layerState: options.state },
    ignored: [
      ...place.ignored,
      ...settings.ignored,
      ...decor.ignored,
      ...options.ignored,
      ...unknownEntries(record, options.claimed),
    ],
  };
}

export function simpleCodec(scope: LayerScope): ViewCodec<UrlViewState> {
  return {
    parse: (record, graph) => parseSimple(record, graph, scope),
    serialize: (state, graph) => serializeSimple(state, graph, scope),
  };
}
