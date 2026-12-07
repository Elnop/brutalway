import type { UrlViewState, ViewCodec } from '#src/features/app/AppTypes.ts';
import { entry } from '#src/features/app/lib/fragmentValue.ts';
import { knownFolders } from '#src/features/app/lib/knownFolders.ts';
import { parseDecor } from '#src/features/app/lib/parseDecor.ts';
import { parsePlace } from '#src/features/app/lib/parsePlace.ts';
import { parseSettings } from '#src/features/app/lib/parseSettings.ts';
import { serializeSimple } from '#src/features/app/lib/serializeSimple.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const KNOWN_KEYS = new Set([
  'sel',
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

function unknownEntries(record: FragmentRecord): string[] {
  return Object.entries(record)
    .filter(([key]) => !KNOWN_KEYS.has(key))
    .flatMap(([key, values]) => values.map((value) => entry(key, value)));
}

function parseSimple(
  record: FragmentRecord,
  graph: Graph,
): { state: UrlViewState; ignored: string[] } {
  const place = parsePlace(record, graph, knownFolders(graph));
  const settings = parseSettings(record);
  const decor = parseDecor(record);
  return {
    state: { ...place.patch, ...settings.patch, ...decor.patch },
    ignored: [...place.ignored, ...settings.ignored, ...decor.ignored, ...unknownEntries(record)],
  };
}

export function simpleCodec(): ViewCodec<UrlViewState> {
  return { parse: parseSimple, serialize: serializeSimple };
}
