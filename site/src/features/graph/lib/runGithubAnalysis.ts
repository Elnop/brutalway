import type { GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';

const ANALYSIS_FAILED: AnalysisState = {
  status: 'error',
  message: 'Analysis failed.',
  cliHint: false,
};

type GithubAnalysisRun = {
  analyze: (
    ref: GithubRepoRef,
    signal: AbortSignal,
    onProgress: (done: number, total: number) => void,
  ) => Promise<AnalysisState>;
  onState: (state: AnalysisState) => void;
};

export function runGithubAnalysis(ref: GithubRepoRef, run: GithubAnalysisRun): () => void {
  const controller = new AbortController();
  let current = true;
  function publish(state: AnalysisState) {
    if (current) run.onState(state);
  }
  publish({ status: 'loading', done: 0, total: 0 });
  void run
    .analyze(ref, controller.signal, (done, total) => publish({ status: 'loading', done, total }))
    .then(publish, () => publish(ANALYSIS_FAILED));
  return () => {
    current = false;
    controller.abort();
  };
}
