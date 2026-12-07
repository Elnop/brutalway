import { describe, expect, it } from 'vitest';
import type { AnalysisState, GraphInput } from '@/features/graph/GraphTypes.ts';
import { graphView } from '@/features/graph/lib/graphView.ts';

const GITHUB: AnalysisState = { status: 'loading', done: 0, total: 0 };
const REF = { owner: 'o', repo: 'r', ref: null, subdir: null };

describe('graphView', () => {
  it('is retryable for a repository', () => {
    const input: GraphInput = { kind: 'github', ref: REF };
    expect(graphView(input, GITHUB, null).retryable).toBe(true);
  });

  it('is not retryable for an invalid repository', () => {
    const input: GraphInput = { kind: 'error', message: 'bad' };
    const view = graphView(input, GITHUB, null);
    expect(view.retryable).toBe(false);
    expect(view.analysis.status).toBe('error');
  });

  it('is not retryable for a file', () => {
    expect(graphView(null, GITHUB, null).retryable).toBe(false);
  });
});
