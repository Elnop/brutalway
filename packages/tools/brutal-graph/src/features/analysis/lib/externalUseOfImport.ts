import { externalOfSpecifier } from '#src/shared/graph-format/lib/externalOfSpecifier.ts';
import type { ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';
import type { ExternalLocation } from '#src/shared/graph-format/GraphTypes.ts';

export function externalUseOfImport(
  packageName: string,
  raw: RawImport,
  locate: (offset: number) => ExternalLocation,
): ExternalUse {
  return {
    ...externalOfSpecifier(packageName, raw.specifier),
    edgeKind: raw.kind,
    location: { ...locate(raw.offset), target: raw.specifier },
  };
}
