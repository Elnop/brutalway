import type { JsonObject } from '#src/shared/graph-format/GraphTypes.ts';
import { findExternalEdgeError } from '#src/shared/graph-format/lib/findExternalEdgeError.ts';
import { findExternalError } from '#src/shared/graph-format/lib/findExternalError.ts';
import { findDuplicateIdError } from '#src/shared/graph-format/lib/findDuplicateIdError.ts';
import { findFirstError } from '#src/shared/graph-format/lib/findFirstError.ts';

export function findExternalsError(document: JsonObject, fileCount: number): string | null {
  const { externals, externalEdges } = document;
  if (!Array.isArray(externals) || !Array.isArray(externalEdges)) {
    return 'Invalid brutal-graph file: the collections must be arrays.';
  }
  const counts = { files: fileCount, externals: externals.length };
  return (
    findFirstError(externals, findExternalError) ??
    findDuplicateIdError(externals) ??
    findFirstError(externalEdges, (edge, index) => findExternalEdgeError(edge, index, counts))
  );
}
