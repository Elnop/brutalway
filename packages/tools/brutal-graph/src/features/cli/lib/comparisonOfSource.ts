import type { ComparisonContext } from '#src/features/cli/CliTypes.ts';
import { compareCommit } from '#src/features/cli/lib/compareCommit.ts';
import { compareStates } from '#src/features/cli/lib/compareStates.ts';
import { isWorktreeDirty } from '#src/features/cli/lib/isWorktreeDirty.ts';
import type { Comparison, ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

const PULL_MESSAGE = 'Les pull requests ne sont lisibles que depuis GitHub.';

async function compareDefault(context: ComparisonContext): Promise<Comparison | { error: string }> {
  if (await isWorktreeDirty(context.root)) {
    return compareStates(context.root, { base: 'HEAD', head: null }, context.analyze);
  }
  return compareCommit(context, 'HEAD');
}

export function comparisonOfSource(
  context: ComparisonContext,
  source: ComparisonSource,
): Promise<Comparison | { error: string }> {
  switch (source.kind) {
    case 'pr':
      return Promise.resolve({ error: PULL_MESSAGE });
    case 'commit':
      return compareCommit(context, source.sha);
    case 'commits':
      return compareStates(context.root, { base: source.base, head: source.head }, context.analyze);
    case 'worktree':
      return compareStates(context.root, { base: source.base, head: null }, context.analyze);
    case 'default':
      return compareDefault(context);
  }
}
