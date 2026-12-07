import { useJsonGraph } from '@/features/graph/hooks/useJsonGraph.ts';
import { useRepositoryInput } from '@/features/graph/hooks/useRepositoryInput.ts';
import { chooseAnalysis } from '@/features/graph/lib/chooseAnalysis.ts';
import { repositoryTarget } from '@/features/graph/lib/repositoryTarget.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

export function useGraphPage() {
  const source = useRepositoryInput();
  const jsonGraph = useJsonGraph();
  const view = chooseAnalysis(source.github, jsonGraph.json, source.repository);

  function submitRepository(url: string) {
    jsonGraph.clear();
    const target = repositoryTarget(window.location.hash, url);
    if (target.retry) source.retry();
    else window.location.hash = target.hash;
  }

  function submitJsonFile(file: File) {
    if (source.repository !== '') window.location.hash = GRAPH_ROUTE;
    jsonGraph.loadFile(file);
  }

  return { source, view, submitRepository, submitJsonFile };
}
