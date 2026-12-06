import { IMPORT_KINDS, LANGS, ROLES } from '#src/shared/graph-format/GraphConfig.ts';
import {
  isCount,
  isNullableString,
  isOneOf,
  isRecord,
  isString,
} from '#src/shared/graph-format/lib/jsonGuards.ts';

export function findFileError(file: unknown, index: number): string | null {
  const label = `files[${index}]`;
  if (!isRecord(file)) {
    return `Invalid ${label}: expected an object.`;
  }
  if (!isString(file.path)) {
    return `Invalid ${label}: "path" must be a string.`;
  }
  if (!isOneOf(file.role, ROLES)) {
    return `Invalid ${label}: unknown role.`;
  }
  if (!isOneOf(file.lang, LANGS)) {
    return `Invalid ${label}: unknown lang.`;
  }
  if (!isCount(file.size)) {
    return `Invalid ${label}: "size" must be a non-negative integer.`;
  }
  if (file.content !== undefined && !isString(file.content)) {
    return `Invalid ${label}: "content" must be a string.`;
  }
  return null;
}

export function findEdgeError(edge: unknown, index: number, fileCount: number): string | null {
  const label = `edges[${index}]`;
  if (!isRecord(edge)) {
    return `Invalid ${label}: expected an object.`;
  }
  const { from, to } = edge;
  if (!isCount(from) || !isCount(to) || from >= fileCount || to >= fileCount) {
    return `Invalid ${label}: edge index outside files.`;
  }
  if (!isOneOf(edge.kind, IMPORT_KINDS)) {
    return `Invalid ${label}: unknown kind.`;
  }
  if (typeof edge.cycle !== 'boolean') {
    return `Invalid ${label}: "cycle" must be a boolean.`;
  }
  return null;
}

export function findProjectError(project: unknown, index: number): string | null {
  if (!isRecord(project) || !isString(project.path) || !isNullableString(project.name)) {
    return `Invalid projects[${index}]: expected a path and a nullable name.`;
  }
  return null;
}

export function findUnresolvedError(
  unresolved: unknown,
  index: number,
  fileCount: number,
): string | null {
  const label = `unresolvedImports[${index}]`;
  if (!isRecord(unresolved) || !isString(unresolved.specifier)) {
    return `Invalid ${label}: expected a file index and a specifier.`;
  }
  const { from } = unresolved;
  return isCount(from) && from < fileCount ? null : `Invalid ${label}: index outside files.`;
}

export function findExternalError(external: unknown, index: number): string | null {
  if (!isRecord(external) || !isString(external.name) || !isCount(external.count)) {
    return `Invalid externals[${index}]: expected a name and a count.`;
  }
  return null;
}
