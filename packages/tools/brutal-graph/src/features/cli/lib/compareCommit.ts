import type { ComparisonContext } from '#src/features/cli/CliTypes.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { compareStates } from '#src/features/cli/lib/compareStates.ts';
import { parentCommitOf } from '#src/features/cli/lib/parentCommitOf.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';

export async function compareCommit(
  context: ComparisonContext,
  ref: string,
): Promise<Comparison | { error: string }> {
  const commit = await commitOf(context.root, ref);
  if (typeof commit === 'object') {
    return commit;
  }
  const parent = await parentCommitOf(context.root, commit);
  if (typeof parent === 'object') {
    return parent;
  }
  return compareStates(context.root, { base: parent, head: commit }, context.analyze);
}
