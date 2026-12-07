import type {
  ComparisonRequest,
  GithubComparison,
  GithubLoadOptions,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { loadChangedHead } from '#src/features/github-source/lib/loadChangedHead.ts';
import { loadGithubRepo } from '#src/features/github-source/lib/loadGithubRepo.ts';
import { renamesOf } from '#src/features/github-source/lib/renamesOf.ts';

export async function loadSides(
  request: ComparisonRequest,
  options: GithubLoadOptions,
): Promise<GithubComparison> {
  const { repository, head, compared } = request;
  const base = await loadGithubRepo({ ...repository, ref: compared.mergeBase }, options);
  if ('error' in base) {
    return base;
  }
  const loaded = await loadChangedHead({ repository, head, files: compared.files, base }, options);
  if ('error' in loaded) {
    return loaded;
  }
  return { base, head: loaded.value, renames: renamesOf(compared.files) };
}
