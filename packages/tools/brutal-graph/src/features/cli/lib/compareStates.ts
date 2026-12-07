import type { Analyze, CompareSpec } from '#src/features/cli/CliTypes.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { gitSourceFs } from '#src/features/cli/lib/gitSourceFs.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';
import { readGitRenames } from '#src/features/cli/lib/readGitRenames.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

async function compareCommits(
  root: string,
  refs: CompareSpec,
  analyze: Analyze,
): Promise<GraphDiff> {
  const headFs = refs.head === null ? await nodeSourceFs(root) : await gitSourceFs(root, refs.head);
  const [baseGraph, headGraph, renames] = await Promise.all([
    gitSourceFs(root, refs.base).then((fs) => analyze(fs, refs.base)),
    analyze(headFs, refs.head),
    readGitRenames(root, refs.base, refs.head),
  ]);
  return diffGraphs(baseGraph, headGraph, renames);
}

export async function compareStates(
  root: string,
  spec: CompareSpec,
  analyze: Analyze,
): Promise<GraphDiff | { error: string }> {
  const base = await commitOf(root, spec.base);
  const head = spec.head === null ? null : await commitOf(root, spec.head);
  if (typeof base === 'object') {
    return base;
  }
  if (head !== null && typeof head === 'object') {
    return head;
  }
  try {
    return await compareCommits(root, { base, head }, analyze);
  } catch (error) {
    return { error: errorMessage(error) };
  }
}
