import { useEffect, useState } from 'react';
import type { GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState, StoredAnalysis } from '@/features/graph/GraphTypes.ts';
import { analyzeGithub } from '@/features/graph/lib/analyzeGithub.ts';
import { currentAnalysis } from '@/features/graph/lib/currentAnalysis.ts';
import { githubClient } from '@/features/graph/lib/githubClient.ts';
import { runGithubAnalysis } from '@/features/graph/lib/runGithubAnalysis.ts';

function analyzeWithBrowserFetch(
  ref: GithubRepoRef,
  signal: AbortSignal,
  onProgress: (done: number, total: number) => void,
): Promise<AnalysisState> {
  return analyzeGithub(ref, { fetch: githubClient(signal), onProgress });
}

export function useGithubAnalysis(ref: GithubRepoRef | null, attempt: number): AnalysisState {
  const [stored, setStored] = useState<StoredAnalysis>({
    ref: null,
    attempt: 0,
    state: { status: 'idle' },
  });

  useEffect(() => {
    if (ref === null) return undefined;
    return runGithubAnalysis(ref, {
      analyze: analyzeWithBrowserFetch,
      onState: (state) => setStored({ ref, attempt, state }),
    });
  }, [ref, attempt]);

  return currentAnalysis(ref, attempt, stored);
}
