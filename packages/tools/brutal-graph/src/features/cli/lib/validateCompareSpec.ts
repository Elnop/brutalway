import type { CompareSpec } from '#src/features/cli/CliTypes.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { requireGitRepository } from '#src/features/cli/lib/requireGitRepository.ts';

export async function validateCompareSpec(
  root: string,
  spec: CompareSpec,
): Promise<{ error: string } | null> {
  const notGit = await requireGitRepository(root);
  if (notGit !== null) {
    return notGit;
  }
  const refs = await Promise.all(
    [spec.base, ...(spec.head === null ? [] : [spec.head])].map((ref) => commitOf(root, ref)),
  );
  return refs.find((ref) => typeof ref === 'object') ?? null;
}
