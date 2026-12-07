import { describe, expect, it } from 'vitest';
import type { GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { runGithubAnalysis } from '@/features/graph/lib/runGithubAnalysis.ts';

const REF: GithubRepoRef = { owner: 'o', repo: 'r', ref: null, subdir: null };

type Pending = { signal: AbortSignal; resolve: (state: AnalysisState) => void };

function deferredAnalyzer() {
  const pending: Pending[] = [];
  function analyze(_ref: GithubRepoRef, signal: AbortSignal) {
    return new Promise<AnalysisState>((resolve) => pending.push({ signal, resolve }));
  }
  return { analyze, pending };
}

function errorState(message: string): AnalysisState {
  return { status: 'error', message, cliHint: false };
}

describe('useGithubAnalysis', () => {
  it('ignores the result of a superseded run', async () => {
    const { analyze, pending } = deferredAnalyzer();
    const states: AnalysisState[] = [];
    function onState(state: AnalysisState) {
      states.push(state);
    }

    const cancelFirst = runGithubAnalysis(REF, { analyze, onState });
    cancelFirst();
    runGithubAnalysis(REF, { analyze, onState });
    pending[0]?.resolve(errorState('first'));
    pending[1]?.resolve(errorState('second'));
    await Promise.resolve();
    await Promise.resolve();

    expect(pending[0]?.signal.aborted).toBe(true);
    expect(pending[1]?.signal.aborted).toBe(false);
    expect(states.filter((state) => state.status === 'error')).toStrictEqual([
      errorState('second'),
    ]);
  });

  it('publishes an error state when the analysis rejects', async () => {
    const states: AnalysisState[] = [];

    runGithubAnalysis(REF, {
      analyze: () => Promise.reject(new Error('boom')),
      onState: (state) => states.push(state),
    });
    await Promise.resolve();
    await Promise.resolve();

    expect(states.at(-1)).toStrictEqual({
      status: 'error',
      message: 'Analysis failed.',
      cliHint: false,
    });
  });

  it('reports loading first', () => {
    const { analyze } = deferredAnalyzer();
    const states: AnalysisState[] = [];

    runGithubAnalysis(REF, { analyze, onState: (state) => states.push(state) });

    expect(states).toStrictEqual([{ status: 'loading', done: 0, total: 0 }]);
  });
});
