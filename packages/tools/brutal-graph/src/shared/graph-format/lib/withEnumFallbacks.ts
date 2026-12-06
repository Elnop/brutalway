import { IMPORT_KINDS, LANGS, ROLES } from '#src/shared/graph-format/GraphConfig.ts';
import type { JsonObject } from '#src/shared/graph-format/GraphTypes.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';

function knownOr(value: unknown, allowed: string[], fallback: string): unknown {
  return isString(value) && !allowed.includes(value) ? fallback : value;
}

function fileWithFallbacks(file: unknown): unknown {
  if (!isRecord(file)) {
    return file;
  }
  return {
    ...file,
    role: knownOr(file.role, ROLES, 'module'),
    lang: knownOr(file.lang, LANGS, 'ts'),
  };
}

function edgeWithFallbacks(edge: unknown): unknown {
  return isRecord(edge) ? { ...edge, kind: knownOr(edge.kind, IMPORT_KINDS, 'static') } : edge;
}

export function withEnumFallbacks(document: JsonObject): JsonObject {
  const { files, edges } = document;
  return {
    ...document,
    files: Array.isArray(files) ? files.map(fileWithFallbacks) : files,
    edges: Array.isArray(edges) ? edges.map(edgeWithFallbacks) : edges,
  };
}
