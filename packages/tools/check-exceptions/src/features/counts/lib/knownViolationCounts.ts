import { field } from '#src/features/counts/lib/field.ts';
import { parseJson } from '#src/features/counts/lib/parseJson.ts';
import type { Snapshot } from '#src/shared/features/snapshot/SnapshotTypes.ts';

export function knownViolationCounts(
  snapshot: Snapshot,
  file: string,
  tool: string,
): [string, number][] {
  const parsed = parseJson(snapshot.read(file), file);
  const entries: unknown[] = Array.isArray(parsed) ? parsed : [];
  return entries.map((entry): [string, number] => {
    const rule = field(entry, 'rule');
    const count = field(entry, 'count');
    return [
      `${tool} ${typeof rule === 'string' ? rule : 'entry'}`,
      typeof count === 'number' ? count : 1,
    ];
  });
}
