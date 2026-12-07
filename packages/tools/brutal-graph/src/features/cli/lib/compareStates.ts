import type { Analyze, CompareSpec } from '#src/features/cli/CliTypes.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { compareFileSystems } from '#src/features/cli/lib/compareFileSystems.ts';
import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { gitSourceFs } from '#src/features/cli/lib/gitSourceFs.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';
import { requireGitRepository } from '#src/features/cli/lib/requireGitRepository.ts';

async function compareCommits(
  root: string,
  refs: CompareSpec,
  analyze: Analyze,
): Promise<Comparison> {
  const headFs = refs.head === null ? await nodeSourceFs(root) : await gitSourceFs(root, refs.head);
  const baseFs = await gitSourceFs(root, refs.base);
  return compareFileSystems({ root, refs, analyze, baseFs, headFs });
}

export async function compareStates(
  root: string,
  spec: CompareSpec,
  analyze: Analyze,
): Promise<Comparison | { error: string }> {
  const notGit = await requireGitRepository(root);
  const base = notGit ?? (await commitOf(root, spec.base));
  const head =
    spec.head === null || typeof base === 'object' ? null : await commitOf(root, spec.head);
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
