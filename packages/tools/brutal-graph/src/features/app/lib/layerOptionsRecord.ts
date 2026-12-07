import type { LayerDeclaration } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';

type ParsedOptions = { state: Record<string, string[]>; ignored: string[]; claimed: string[] };

function ownEntries<T>(layer: LayerDeclaration, record: Record<string, T>): [string, T][] {
  return Object.entries(record).filter(([key]) => key.startsWith(`${layer.id}.`));
}

export function parseLayerOptions(
  record: FragmentRecord,
  layer: LayerDeclaration | null,
): ParsedOptions {
  if (layer?.options === undefined) {
    return { state: {}, ignored: [], claimed: [] };
  }
  const own = ownEntries(layer, record);
  const parsed = layer.options.parse(Object.fromEntries(own));
  return {
    state: Object.fromEntries(ownEntries(layer, parsed.state)),
    ignored: parsed.ignored,
    claimed: own.map(([key]) => key),
  };
}

export function serializeLayerOptions(
  state: Record<string, string[]>,
  layer: LayerDeclaration | null,
): FragmentRecord {
  if (layer?.options === undefined) {
    return {};
  }
  const written = layer.options.serialize(Object.fromEntries(ownEntries(layer, state)));
  return Object.fromEntries(ownEntries(layer, written));
}
