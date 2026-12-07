import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

export function isCommitList(value: unknown): value is CommitInfo[] {
  return Array.isArray(value);
}
