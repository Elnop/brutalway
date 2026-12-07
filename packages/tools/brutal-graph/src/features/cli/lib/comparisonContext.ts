import type { Analyze, ComparisonContext } from '#src/features/cli/CliTypes.ts';
import { CACHED_COMMITS } from '#src/features/cli/CliConfig.ts';
import { cachedSides } from '#src/features/cli/lib/cachedSides.ts';
import { sideLoader } from '#src/features/cli/lib/sideLoader.ts';
import { requireGitRepository } from '#src/features/cli/lib/requireGitRepository.ts';

export async function comparisonContext(
  root: string,
  analyze: Analyze,
): Promise<ComparisonContext | undefined> {
  return (await requireGitRepository(root)) === null
    ? { root, load: cachedSides(sideLoader(root, analyze), CACHED_COMMITS) }
    : undefined;
}
