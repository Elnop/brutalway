import type { Graph, JsonObject, ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { checkGraphVersion } from '#src/shared/graph-format/lib/checkGraphVersion.ts';
import { findGraphError } from '#src/shared/graph-format/lib/findGraphError.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';
import { prepareDocument } from '#src/shared/graph-format/lib/prepareDocument.ts';

function isGraph(document: JsonObject): document is Graph {
  return findGraphError(document) === null;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function parseGraphJson(text: string): ParsedGraph {
  const document = parseJson(text);
  if (document === undefined) {
    return { error: 'The file is not valid JSON.' };
  }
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
