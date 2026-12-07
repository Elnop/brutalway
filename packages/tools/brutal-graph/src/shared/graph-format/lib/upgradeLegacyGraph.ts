import { FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
import type { JsonObject } from '#src/shared/graph-format/GraphTypes.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';
import { externalOfSpecifier } from '#src/shared/graph-format/lib/externalOfSpecifier.ts';

function nodeOfLegacyExternal(external: unknown): unknown {
  if (!isRecord(external) || !isString(external.name)) {
    return external;
  }
  const { kind, name } = externalOfSpecifier(external.name, external.name);
  return { id: `${kind}:${name}`, kind, name };
}

export function upgradeLegacyGraph(document: JsonObject): JsonObject {
  const { externals } = document;
  return {
    ...document,
    formatVersion: FORMAT_VERSION,
    externals: Array.isArray(externals) ? externals.map(nodeOfLegacyExternal) : externals,
    externalEdges: [],
  };
}
