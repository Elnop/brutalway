import type { CompareSpec, LoadSide } from '#src/features/cli/CliTypes.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { compareFileSystems } from '#src/features/cli/lib/compareFileSystems.ts';
import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { requireGitRepository } from '#src/features/cli/lib/requireGitRepository.ts';

async function compareCommits(
  root: string,
  refs: CompareSpec,
  load: LoadSide,
): Promise<Comparison> {
  const [base, head] = await Promise.all([load(refs.base), load(refs.head)]);
  return compareFileSystems({ root, refs, base, head });
}

export async function compareStates(
  root: string,
  spec: CompareSpec,
  load: LoadSide,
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
    return await compareCommits(root, { base, head }, load);
  } catch (error) {
    return { error: errorMessage(error) };
  }
}
