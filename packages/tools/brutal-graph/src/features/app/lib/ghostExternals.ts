import type { Comparison, GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

export function ghostExternals({ head, diff }: Comparison): GraphExternal[] {
  const kept = new Set(head.externals.map((external) => external.id));
  return diff.externals.removed.filter((external) => !kept.has(external.id));
}
