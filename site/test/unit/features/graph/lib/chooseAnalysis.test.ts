import { describe, expect, it } from 'vitest';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { chooseAnalysis } from '@/features/graph/lib/chooseAnalysis.ts';

const GITHUB: AnalysisState = { status: 'loading', done: 1, total: 2 };
const JSON_STATE: AnalysisState = { status: 'error', message: 'bad', cliHint: false };

describe('chooseAnalysis', () => {
  it('shows the github analysis without a json', () => {
    expect(chooseAnalysis(GITHUB, null, true)).toStrictEqual({
      analysis: GITHUB,
      viewKey: 'github',
    });
  });

  it('replaces the github graph with a dropped json', () => {
    const json = { id: 3, name: 'g.json', state: JSON_STATE };
    expect(chooseAnalysis(GITHUB, json, false)).toStrictEqual({
      analysis: JSON_STATE,
      viewKey: 'json-3',
    });
  });

  it('gives each dropped json its own view key', () => {
    const first = chooseAnalysis(GITHUB, { id: 1, name: 'a.json', state: JSON_STATE }, false);
    const second = chooseAnalysis(GITHUB, { id: 2, name: 'b.json', state: JSON_STATE }, false);
    expect(first.viewKey).not.toBe(second.viewKey);
  });

  it('gives the page back to a submitted repository', () => {
    const json = { id: 3, name: 'g.json', state: JSON_STATE };
    expect(chooseAnalysis(GITHUB, json, true).analysis).toBe(GITHUB);
  });
});
