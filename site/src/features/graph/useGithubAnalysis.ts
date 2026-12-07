import { useEffect, useState } from 'react';
import type { GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { analyzeGithub } from '@/features/graph/lib/analyzeGithub.ts';
import { githubClient } from '@/features/graph/lib/githubClient.ts';
import { runGithubAnalysis } from '@/features/graph/lib/runGithubAnalysis.ts';

function analyzeWithBrowserFetch(
  ref: GithubRepoRef,
  signal: AbortSignal,
  onProgress: (done: number, total: number) => void,
): Promise<AnalysisState> {
  return analyzeGithub(ref, { fetch: githubClient(signal), onProgress });
}

export function useGithubAnalysis(ref: GithubRepoRef | null): AnalysisState {
  const [state, setState] = useState<AnalysisState>({ status: 'idle' });

  useEffect(() => {
    if (ref === null) return undefined;
    return runGithubAnalysis(ref, { analyze: analyzeWithBrowserFetch, onState: setState });
  }, [ref]);

  return ref === null ? { status: 'idle' } : state;
}
