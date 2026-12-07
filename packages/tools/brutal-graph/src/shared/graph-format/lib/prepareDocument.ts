import type { JsonObject } from '#src/shared/graph-format/GraphTypes.ts';
import { readFormatVersion } from '#src/shared/graph-format/lib/checkFormatVersion.ts';
import { upgradeLegacyGraph } from '#src/shared/graph-format/lib/upgradeLegacyGraph.ts';
import { withEnumFallbacks } from '#src/shared/graph-format/lib/withEnumFallbacks.ts';

function isLegacy(version: string): boolean {
  const found = readFormatVersion(version);
  return found !== null && found.major < 2;
}

export function prepareDocument(
  document: JsonObject,
  version: string,
  newerMinor: boolean,
): JsonObject {
  const current = isLegacy(version) ? upgradeLegacyGraph(document) : document;
  const checked = newerMinor ? withEnumFallbacks(current) : current;
  return {
    ...checked,
    unresolvedImports: checked.unresolvedImports ?? [],
    externalEdges: checked.externalEdges ?? [],
  };
}
