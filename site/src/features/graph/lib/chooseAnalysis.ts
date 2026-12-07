import type { AnalysisState, JsonInput } from '@/features/graph/GraphTypes.ts';

type ChosenAnalysis = {
  analysis: AnalysisState;
  viewKey: string;
};

export function chooseAnalysis(
  github: AnalysisState,
  json: JsonInput | null,
  repository: string,
): ChosenAnalysis {
  if (json === null || repository !== '') return { analysis: github, viewKey: 'github' };
  return { analysis: json.state, viewKey: `json-${json.id}` };
}
