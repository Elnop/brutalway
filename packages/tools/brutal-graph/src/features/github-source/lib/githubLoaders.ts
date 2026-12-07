import type {
  GithubCapabilities,
  GithubComparisonOptions,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { analyzedComparison } from '#src/features/github-source/lib/analyzedComparison.ts';
import { comparisonTargetOf } from '#src/features/github-source/lib/comparisonTargetOf.ts';
import { loadGithubCommits } from '#src/features/github-source/lib/loadGithubCommits.ts';
import { loadGithubComparison } from '#src/features/github-source/lib/loadGithubComparison.ts';
import { recordedSides } from '#src/features/github-source/lib/recordedSides.ts';
import { rejectedWith } from '#src/features/github-source/lib/rejectedWith.ts';
import type { Comparison, ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type Repository = { owner: string; repo: string };

function loadOptions(options: GithubComparisonOptions) {
  const { fetch, onProgress } = options;
  return { fetch, ...(onProgress === undefined ? {} : { onProgress }) };
}

async function loadComparison(
  repository: Repository,
  options: GithubComparisonOptions,
  source: ComparisonSource,
): Promise<Comparison> {
  const target = await comparisonTargetOf(repository, source, options.fetch);
  const loaded =
    'error' in target ? target : await loadGithubComparison(target.value, loadOptions(options));
  return 'error' in loaded
    ? rejectedWith(loaded.error)
    : analyzedComparison(loaded, repository.repo, options.analyze);
}

async function listCommits(
  repository: Repository,
  options: GithubComparisonOptions,
  from: string | undefined,
) {
  const listed = await loadGithubCommits({ ...repository, from: from ?? null }, options);
  return 'error' in listed ? rejectedWith(listed.error) : listed.commits;
}

export function githubLoaders(
  repository: Repository,
  options: GithubComparisonOptions,
): GithubCapabilities {
  const recorded = recordedSides(options.analyze);
  const recording = { ...options, analyze: recorded.analyze };
  return {
    loadComparison: (source) => loadComparison(repository, recording, source),
    listCommits: (from) => listCommits(repository, options, from),
    readSource: recorded.read,
  };
}
