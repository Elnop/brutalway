import { useMemo } from 'react';
import { useGithubAnalysis } from '@/features/graph/hooks/useGithubAnalysis.ts';
import { graphInput } from '@/features/graph/lib/graphInput.ts';
import { repoOfHash } from '@/features/graph/lib/repoOfHash.ts';
import { useHash } from '@/shared/hash/useHash.ts';

export function useRepositoryInput() {
  const repository = repoOfHash(useHash());
  const input = useMemo(() => (repository === '' ? null : graphInput(repository)), [repository]);
  const github = useGithubAnalysis(input?.kind === 'github' ? input.ref : null);
  return { repository, input, github };
}
