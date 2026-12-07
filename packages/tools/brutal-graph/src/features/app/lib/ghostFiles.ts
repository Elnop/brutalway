import type { Comparison, GraphFile } from '#src/shared/graph-format/GraphTypes.ts';

export function ghostFiles({ base, diff }: Comparison): GraphFile[] {
  const removed = new Set(diff.files.removed);
  return base.files.filter((file) => removed.has(file.path));
}
