import type { useJsonGraph } from '@/features/graph/hooks/useJsonGraph.ts';
import type { useRepositoryInput } from '@/features/graph/hooks/useRepositoryInput.ts';
import { repositoryTarget } from '@/features/graph/lib/repositoryTarget.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

const FILE_ROUTE = `${GRAPH_ROUTE}?file`;

export function useGraphActions(
  source: ReturnType<typeof useRepositoryInput>,
  jsonGraph: ReturnType<typeof useJsonGraph>,
  dismissNotice: () => void,
) {
  function submitRepository(url: string) {
    dismissNotice();
    jsonGraph.clear();
    const target = repositoryTarget(window.location.hash, url);
    if (target.retry) source.retry();
    else window.location.hash = target.hash;
  }

  function submitJsonFile(file: File) {
    dismissNotice();
    jsonGraph.loadFile(file);
    window.location.hash = FILE_ROUTE;
  }

  return { submitRepository, submitJsonFile };
}
