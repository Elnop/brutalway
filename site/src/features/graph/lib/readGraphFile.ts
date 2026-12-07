import { parseGraphJson } from 'brutal-graph/analyze';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { jsonSourceProvider } from '@/features/graph/lib/jsonSourceProvider.ts';

export function readGraphFile(text: string): AnalysisState {
  const parsed = parseGraphJson(text);
  if ('error' in parsed) return { status: 'error', message: parsed.error, cliHint: false };
  return {
    status: 'ready',
    graph: parsed.graph,
    sources: jsonSourceProvider(parsed.graph),
    warning: parsed.warning,
  };
}
