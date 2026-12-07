import { useMemo, useState } from 'react';
import { useGithubAnalysis } from '@/features/graph/hooks/useGithubAnalysis.ts';
import { graphInput } from '@/features/graph/lib/graphInput.ts';
import { repoOfHash } from '@/shared/graph-route/lib/repoOfHash.ts';
import { useHash } from '@/shared/hash/useHash.ts';

export function useRepositoryInput() {
  const repository = repoOfHash(useHash());
  const [attempt, setAttempt] = useState(0);
  const input = useMemo(() => (repository === '' ? null : graphInput(repository)), [repository]);
  const github = useGithubAnalysis(input?.kind === 'github' ? input.ref : null, attempt);
  return { repository, input, github, retry: () => setAttempt((count) => count + 1) };
}
