import type { GithubRepoRef } from 'brutal-graph/analyze';
import { useJsonGraph } from '@/features/graph/hooks/useJsonGraph.ts';
import { useRepositoryInput } from '@/features/graph/hooks/useRepositoryInput.ts';
import { chooseAnalysis } from '@/features/graph/lib/chooseAnalysis.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

export function useGraphPage() {
  const source = useRepositoryInput();
  const jsonGraph = useJsonGraph();
  const view = chooseAnalysis(source.github, jsonGraph.json, source.repository);

  function submitRepository(_ref: GithubRepoRef, url: string) {
    jsonGraph.clear();
    window.location.hash = `${GRAPH_ROUTE}?repo=${encodeURIComponent(url)}`;
  }

  function submitJsonFile(file: File) {
    if (source.repository !== '') window.location.hash = GRAPH_ROUTE;
    jsonGraph.loadFile(file);
  }

  return { source, view, submitRepository, submitJsonFile };
}
