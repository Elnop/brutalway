import { isRecord } from '#src/shared/graph-format/lib/jsonGuards.ts';

export function findDuplicateIdError(externals: unknown[]): string | null {
  const seen = new Set<unknown>();
  for (const [index, external] of externals.entries()) {
    const id = isRecord(external) ? external.id : undefined;
    if (seen.has(id)) {
      return `Invalid externals[${index}]: the id "${String(id)}" is already used.`;
    }
    seen.add(id);
  }
  return null;
}
