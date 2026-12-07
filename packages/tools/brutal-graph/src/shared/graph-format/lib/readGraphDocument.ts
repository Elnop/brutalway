import type { Graph, JsonObject, ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { checkGraphVersion } from '#src/shared/graph-format/lib/checkGraphVersion.ts';
import { findGraphError } from '#src/shared/graph-format/lib/findGraphError.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';
import { prepareDocument } from '#src/shared/graph-format/lib/prepareDocument.ts';

function isGraph(document: JsonObject): document is Graph {
  return findGraphError(document) === null;
}

export function readGraphDocument(document: unknown): ParsedGraph {
  if (!isRecord(document) || !isString(document.formatVersion)) {
    return { error: 'This file is not a brutal-graph graph: "formatVersion" is missing.' };
  }
  const version = checkGraphVersion(document.formatVersion);
  if ('error' in version) {
    return version;
  }
  const candidate = prepareDocument(document, document.formatVersion, version.warning !== null);
  const shapeError = findGraphError(candidate);
  if (shapeError !== null || !isGraph(candidate)) {
    return { error: shapeError ?? 'This file is not a valid brutal-graph graph.' };
  }
  return { graph: candidate, warning: version.warning };
}
