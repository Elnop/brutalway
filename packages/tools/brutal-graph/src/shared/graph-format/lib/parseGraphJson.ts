import { FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
import type { Graph, JsonObject, ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { checkFormatVersion } from '#src/shared/graph-format/lib/checkFormatVersion.ts';
import { findGraphError } from '#src/shared/graph-format/lib/findGraphError.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';
import { withEnumFallbacks } from '#src/shared/graph-format/lib/withEnumFallbacks.ts';

function isGraph(document: JsonObject): document is Graph {
  return findGraphError(document) === null;
}

function describeNewerVersion(version: string): string {
  return (
    `This brutal-graph file uses format ${version}, ` +
    `newer than the supported ${FORMAT_VERSION}. Update brutal-graph to read it.`
  );
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function checkVersion(version: string): { error: string } | { warning: string | null } {
  const check = checkFormatVersion(version);
  if (check === 'invalid') {
    return { error: `This file is not a brutal-graph graph: invalid format version "${version}".` };
  }
  if (check === 'newer-major') {
    return { error: describeNewerVersion(version) };
  }
  return { warning: check === 'newer-minor' ? describeNewerVersion(version) : null };
}

export function parseGraphJson(text: string): ParsedGraph {
  const document = parseJson(text);
  if (document === undefined) {
    return { error: 'The file is not valid JSON.' };
  }
  if (!isRecord(document) || !isString(document.formatVersion)) {
    return { error: 'This file is not a brutal-graph graph: "formatVersion" is missing.' };
  }
  const versionResult = checkVersion(document.formatVersion);
  if ('error' in versionResult) {
    return versionResult;
  }
  const checked = versionResult.warning === null ? document : withEnumFallbacks(document);
  const candidate = { ...checked, unresolvedImports: checked.unresolvedImports ?? [] };
  const shapeError = findGraphError(candidate);
  if (shapeError !== null || !isGraph(candidate)) {
    return { error: shapeError ?? 'This file is not a valid brutal-graph graph.' };
  }
  return { graph: candidate, warning: versionResult.warning };
}
