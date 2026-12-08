import type { LayerScope, UrlViewState, ViewCodec } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { entry } from '#src/features/app/lib/fragmentValue.ts';
import { knownFolders } from '#src/features/app/lib/knownFolders.ts';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { parseLayerOptions } from '#src/features/app/lib/layerOptionsRecord.ts';
import { parseDecor } from '#src/features/app/lib/parseDecor.ts';
import { parseExternalSelection } from '#src/features/app/lib/parseExternalSelection.ts';
import { parsePlace } from '#src/features/app/lib/parsePlace.ts';
import { parseSettings } from '#src/features/app/lib/parseSettings.ts';
import { inactiveHiddenByDefault } from '#src/features/app/lib/inactiveDefault.ts';
import { serializeSimple } from '#src/features/app/lib/serializeSimple.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const KNOWN_KEYS = new Set([
  'sel',
  'selx',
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

type ParsedSimple = { state: UrlViewState; ignored: string[] };

function unknownEntries(record: FragmentRecord, claimed: string[]): string[] {
  return Object.entries(record)
    .filter(([key]) => !KNOWN_KEYS.has(key) && !claimed.includes(key))
    .flatMap(([key, values]) => values.map((value) => entry(key, value)));
}

type SimpleParts = {
  place: ReturnType<typeof parsePlace>;
  external: ReturnType<typeof parseExternalSelection>;
  settings: ReturnType<typeof parseSettings>;
  decor: ReturnType<typeof parseDecor>;
  options: ReturnType<typeof parseLayerOptions>;
};

function combined(parts: SimpleParts, record: FragmentRecord): ParsedSimple {
  const { place, external, settings, decor, options } = parts;
  return {
    state: {
      ...place.patch,
      selected: external.patch,
      ...settings.patch,
      ...decor.patch,
      layerState: options.state,
    },
    ignored: [
      ...place.ignored,
      ...external.ignored,
      ...settings.ignored,
      ...decor.ignored,
      ...options.ignored,
      ...unknownEntries(record, options.claimed),
    ],
  };
}

function parseSimple(record: FragmentRecord, graph: Graph, scope: LayerScope): ParsedSimple {
  const place = parsePlace(record, graph, knownFolders(graph));
  const decor = parseDecor(record, scope);
  const settings = parseSettings(record, inactiveHiddenByDefault(scope));
  const external = parseExternalSelection(record, graph, {
    shown: decor.patch.ext,
    selected: place.patch.selected,
    cwd: place.patch.cwd,
    hideTests: settings.patch.hideTests,
  });
  const options = parseLayerOptions(
    record,
    activeLayer(scope.layers, scope.view, decor.patch.layer),
  );
  return combined({ place, external, settings, decor, options }, record);
}

export function simpleCodec(scope: LayerScope): ViewCodec<UrlViewState> {
  return {
    parse: (record, graph) => parseSimple(record, graph, scope),
    serialize: (state, graph) => serializeSimple(state, graph, scope),
  };
}
