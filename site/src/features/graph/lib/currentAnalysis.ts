import type { GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState, StoredAnalysis } from '@/features/graph/GraphTypes.ts';

const LOADING: AnalysisState = { status: 'loading', done: 0, total: 0 };

export function currentAnalysis(
  ref: GithubRepoRef | null,
  attempt: number,
  stored: StoredAnalysis,
): AnalysisState {
  if (ref === null) return { status: 'idle' };
  return stored.ref === ref && stored.attempt === attempt ? stored.state : LOADING;
}
