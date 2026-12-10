import { useMemo, useState } from 'react';
import { useGithubAnalysis } from '@/features/graph/hooks/useGithubAnalysis.ts';
import { graphInput } from '@/features/graph/lib/graphInput.ts';
import { repoOfSearch } from '@/shared/features/graph-route/lib/repoOfSearch.ts';
import { useLocation } from '@/shared/features/location/useLocation.ts';

export function useRepositoryInput() {
  const repository = repoOfSearch(useLocation().search);
  const [attempt, setAttempt] = useState(0);
  const input = useMemo(() => (repository === '' ? null : graphInput(repository)), [repository]);
  const github = useGithubAnalysis(input?.kind === 'github' ? input.ref : null, attempt);
  return { repository, input, github, retry: () => setAttempt((count) => count + 1) };
}
