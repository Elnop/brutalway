import { describe, expect, it } from 'vitest';
import type { GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { currentAnalysis } from '@/features/graph/lib/currentAnalysis.ts';

const REF: GithubRepoRef = { owner: 'o', repo: 'r', ref: null, subdir: null };
const OTHER: GithubRepoRef = { owner: 'o', repo: 'other', ref: null, subdir: null };
const FAILED: AnalysisState = { status: 'error', message: 'x', cliHint: false };
const LOADING: AnalysisState = { status: 'loading', done: 0, total: 0 };

describe('currentAnalysis', () => {
  it('is idle without a repository', () => {
    expect(currentAnalysis(null, 0, { ref: REF, attempt: 0, state: FAILED })).toStrictEqual({
      status: 'idle',
    });
  });

  it('returns the stored state of the same run', () => {
    expect(currentAnalysis(REF, 0, { ref: REF, attempt: 0, state: FAILED })).toBe(FAILED);
  });

  it('is loading while the stored state belongs to another repository', () => {
    expect(currentAnalysis(OTHER, 0, { ref: REF, attempt: 0, state: FAILED })).toStrictEqual(
      LOADING,
    );
  });

  it('is loading while the stored state belongs to a previous attempt', () => {
    expect(currentAnalysis(REF, 1, { ref: REF, attempt: 0, state: FAILED })).toStrictEqual(LOADING);
  });
});
