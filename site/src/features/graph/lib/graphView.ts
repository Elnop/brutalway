import type { AnalysisState, GraphInput, JsonInput } from '@/features/graph/GraphTypes.ts';
import { chooseAnalysis } from '@/features/graph/lib/chooseAnalysis.ts';

type GraphView = {
  analysis: AnalysisState;
  viewKey: string;
};

export function graphView(
  input: GraphInput | null,
  github: AnalysisState,
  json: JsonInput | null,
): GraphView {
  if (input?.kind === 'error') {
    const analysis: AnalysisState = { status: 'error', message: input.message, cliHint: false };
    return { analysis, viewKey: 'input-error' };
  }
  return chooseAnalysis(github, json, input === null ? '' : 'repository');
}
