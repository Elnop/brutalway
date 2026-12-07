import type { Analyze, ComparisonContext } from '#src/features/cli/CliTypes.ts';
import { requireGitRepository } from '#src/features/cli/lib/requireGitRepository.ts';

export async function comparisonContext(
  root: string,
  analyze: Analyze,
): Promise<ComparisonContext | undefined> {
  return (await requireGitRepository(root)) === null ? { root, analyze } : undefined;
}
