import type {
  Fetched,
  GithubComparisonTarget,
  GithubFetch,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { resolveCommit } from '#src/features/github-source/lib/resolveCommit.ts';
import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type Repository = { owner: string; repo: string };

const WORKTREE_MESSAGE = 'L’arbre de travail n’est lisible qu’avec la ligne de commande.';

export async function comparisonTargetOf(
  repository: Repository,
  source: ComparisonSource,
  fetcher: GithubFetch,
): Promise<Fetched<GithubComparisonTarget>> {
  switch (source.kind) {
    case 'pr':
      return { value: { ...repository, pull: source.number } };
    case 'commit':
      return { value: { ...repository, commit: source.sha } };
    case 'commits':
      return { value: { ...repository, base: source.base, head: source.head } };
    case 'worktree':
      return { error: { code: 'not-found', message: WORKTREE_MESSAGE } };
    case 'default': {
      const sha = await resolveCommit({ ...repository, ref: null, subdir: null }, fetcher);
      return 'error' in sha ? sha : { value: { ...repository, commit: sha.value } };
    }
  }
}
