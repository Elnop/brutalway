import type { useJsonGraph } from '@/features/graph/hooks/useJsonGraph.ts';
import type { useRepositoryInput } from '@/features/graph/hooks/useRepositoryInput.ts';
import { repositoryTarget } from '@/features/graph/lib/repositoryTarget.ts';
import { GRAPH_FILE_ROUTE } from '@/shared/features/links/LinksConfig.ts';
import { useLocation } from '@/shared/features/location/useLocation.ts';
import { navigate } from '@/features/graph/lib/navigate.ts';

export function useGraphActions(
  source: ReturnType<typeof useRepositoryInput>,
  jsonGraph: ReturnType<typeof useJsonGraph>,
  dismissNotice: () => void,
) {
  const { search } = useLocation();

  function submitRepository(url: string) {
    dismissNotice();
    jsonGraph.clear();
    const target = repositoryTarget(search, url);
    if (target.retry) source.retry();
    else navigate(target.href);
  }

  function submitJsonFile(file: File) {
    dismissNotice();
    jsonGraph.loadFile(file);
    navigate(GRAPH_FILE_ROUTE);
  }

  return { submitRepository, submitJsonFile };
}
