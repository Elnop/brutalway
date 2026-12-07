import { isCount, isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';

function isLocation(location: unknown): boolean {
  return (
    isRecord(location) &&
    isCount(location.line) &&
    isCount(location.column) &&
    (location.target === undefined || isString(location.target))
  );
}

export function findExternalEdgeError(
  edge: unknown,
  index: number,
  counts: { files: number; externals: number },
): string | null {
  const label = `externalEdges[${index}]`;
  if (!isRecord(edge)) {
    return `Invalid ${label}: expected an object.`;
  }
  const { from, to } = edge;
  if (!isCount(from) || !isCount(to) || from >= counts.files || to >= counts.externals) {
    return `Invalid ${label}: index outside files or externals.`;
  }
  if (!isString(edge.kind)) {
    return `Invalid ${label}: "kind" must be a string.`;
  }
  if (!Array.isArray(edge.locations) || !edge.locations.every(isLocation)) {
    return `Invalid ${label}: "locations" must be a list of { line, column, target? }.`;
  }
  return null;
}
