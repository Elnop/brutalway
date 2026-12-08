import { EXTERNAL_KINDS } from '#src/features/app/configs/AppConfig.ts';
import type { LayerScope, Parsed, UrlViewState } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { canonicalKinds } from '#src/features/app/lib/canonicalKinds.ts';
import { entry, firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';

type Decor = Pick<UrlViewState, 'layer' | 'ext'>;

function parseLayer(record: FragmentRecord, scope: LayerScope): Parsed<string | null> {
  const { value, extra } = firstOf(record, 'layer');
  const usable = value !== null && activeLayer(scope.layers, scope.view, value) !== null;
  return {
    patch: usable ? value : null,
    ignored: [...ignoredWhen(!usable, 'layer', value), ...extra],
  };
}

function isKnownKind(kind: string): boolean {
  return EXTERNAL_KINDS.includes(kind);
}

function parseExternals(record: FragmentRecord): Parsed<string[]> {
  const kinds = (record['ext'] ?? []).flatMap((value) => value.split(','));
  const named = kinds.flatMap((kind) => (kind === 'all' ? EXTERNAL_KINDS : [kind]));
  return {
    patch: canonicalKinds(named.filter(isKnownKind)),
    ignored: kinds
      .filter((kind) => kind !== 'all' && !isKnownKind(kind))
      .map((kind) => entry('ext', kind)),
  };
}

export function parseDecor(record: FragmentRecord, scope: LayerScope): Parsed<Decor> {
  const layer = parseLayer(record, scope);
  const ext = parseExternals(record);
  return {
    patch: { layer: layer.patch, ext: ext.patch },
    ignored: [...layer.ignored, ...ext.ignored],
  };
}
