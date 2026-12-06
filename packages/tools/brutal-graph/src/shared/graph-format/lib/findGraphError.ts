import {
  findEdgeError,
  findExternalError,
  findFileError,
  findProjectError,
  findUnresolvedError,
} from '#src/shared/graph-format/lib/findItemError.ts';
import type { JsonObject } from '#src/shared/graph-format/GraphTypes.ts';
import {
  isCount,
  isNullableString,
  isRecord,
  isString,
} from '#src/shared/graph-format/lib/jsonGuards.ts';

function findFirstError<Item>(
  items: Item[],
  check: (item: Item, index: number) => string | null,
): string | null {
  for (const [index, item] of items.entries()) {
    const error = check(item, index);
    if (error !== null) {
      return error;
    }
  }
  return null;
}

function findRepoError(repo: unknown): string | null {
  if (
    !isRecord(repo) ||
    !isString(repo.label) ||
    !isNullableString(repo.url) ||
    !isNullableString(repo.commit)
  ) {
    return 'Invalid brutal-graph file: "repo" needs a label, a nullable url and a nullable commit.';
  }
  return null;
}

function findHeaderError(document: JsonObject): string | null {
  const { tool } = document;
  if (!isRecord(tool) || tool.name !== 'brutal-graph' || !isString(tool.version)) {
    return 'Invalid brutal-graph file: "tool" must be { name: "brutal-graph", version }.';
  }
  if (!isString(document.createdAt)) {
    return 'Invalid brutal-graph file: "createdAt" must be a string.';
  }
  if (!isCount(document.unresolved)) {
    return 'Invalid brutal-graph file: "unresolved" must be a non-negative integer.';
  }
  if (document.assets !== undefined && !isCount(document.assets)) {
    return 'Invalid brutal-graph file: "assets" must be a non-negative integer.';
  }
  return findRepoError(document.repo);
}

function findItemsError(document: JsonObject): string | null {
  const { projects, files, edges, externals, unresolvedImports } = document;
  if (
    !Array.isArray(projects) ||
    !Array.isArray(files) ||
    !Array.isArray(edges) ||
    !Array.isArray(externals) ||
    !Array.isArray(unresolvedImports)
  ) {
    return 'Invalid brutal-graph file: the collections must be arrays.';
  }
  return (
    findFirstError(projects, findProjectError) ??
    findFirstError(files, findFileError) ??
    findFirstError(edges, (edge, index) => findEdgeError(edge, index, files.length)) ??
    findFirstError(externals, findExternalError) ??
    findFirstError(unresolvedImports, (item, index) =>
      findUnresolvedError(item, index, files.length),
    )
  );
}

export function findGraphError(document: JsonObject): string | null {
  return findHeaderError(document) ?? findItemsError(document);
}
