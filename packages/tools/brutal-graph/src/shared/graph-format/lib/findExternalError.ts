import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';

export function findExternalError(external: unknown, index: number): string | null {
  if (
    !isRecord(external) ||
    !isString(external.id) ||
    !isString(external.kind) ||
    !isString(external.name) ||
    (external.scope !== undefined && !isString(external.scope))
  ) {
    return `Invalid externals[${index}]: expected an id, a kind, a name and an optional scope.`;
  }
  return null;
}
