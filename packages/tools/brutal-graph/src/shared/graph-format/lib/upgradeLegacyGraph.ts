import { FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
import type { JsonObject } from '#src/shared/graph-format/GraphTypes.ts';
import { externalOfSpecifier } from '#src/shared/graph-format/lib/externalOfSpecifier.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';

function nodeOfLegacyExternal(external: unknown): unknown {
  if (!isRecord(external) || !isString(external.name)) {
    return external;
  }
  const { kind, name } = externalOfSpecifier(external.name, external.name);
  return { id: `${kind}:${name}`, kind, name };
}

function withoutRepeatedIds(nodes: unknown[]): unknown[] {
  const seen = new Set<unknown>();
  return nodes.filter((node) => {
    const id = isRecord(node) ? node.id : undefined;
    const repeated = id !== undefined && seen.has(id);
    seen.add(id);
    return !repeated;
  });
}

export function upgradeLegacyGraph(document: JsonObject): JsonObject {
  const { externals } = document;
  return {
    ...document,
    formatVersion: FORMAT_VERSION,
    externals: Array.isArray(externals)
      ? withoutRepeatedIds(externals.map(nodeOfLegacyExternal))
      : externals,
    externalEdges: [],
  };
}
