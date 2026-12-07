import type { CommitPair, Fetched } from '#src/features/github-source/GithubSourceTypes.ts';

export function commitPairOf(base: unknown, head: unknown, url: string): Fetched<CommitPair> {
  if (typeof base === 'string' && typeof head === 'string') {
    return { value: { base, head } };
  }
  return { error: { code: 'network', message: `Réponse GitHub inattendue (${url}).` } };
}
