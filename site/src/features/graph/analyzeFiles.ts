import { analyzeRepo, memorySourceFs } from 'brutal-graph/analyze';
import type { Graph } from 'brutal-graph/analyze';

export function analyzeFiles(files: Record<string, string>): Promise<Graph> {
  return analyzeRepo(memorySourceFs('repo', files), { label: 'repo', toolVersion: '0.1.0' });
}
