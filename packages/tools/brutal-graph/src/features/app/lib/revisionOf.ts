import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';

export function revisionOf(comparison: Comparison, path: string): string | null {
  const removed = comparison.diff.files.removed.includes(path);
  return removed ? comparison.base.repo.commit : comparison.head.repo.commit;
}
