import { useFileReload } from '@/features/graph/hooks/useFileReload.ts';
import { useGraphActions } from '@/features/graph/hooks/useGraphActions.ts';
import { useJsonGraph } from '@/features/graph/hooks/useJsonGraph.ts';
import { useLastRepository } from '@/features/graph/hooks/useLastRepository.ts';
import { useRepositoryInput } from '@/features/graph/hooks/useRepositoryInput.ts';
import { graphScreenOfHash } from '@/shared/graph-route/lib/graphScreenOfHash.ts';
import { graphView } from '@/features/graph/lib/graphView.ts';
import { useHash } from '@/shared/hash/useHash.ts';

export function useGraphPage() {
  const screen = graphScreenOfHash(useHash());
  const source = useRepositoryInput();
  const jsonGraph = useJsonGraph();
  const fileReload = useFileReload(screen, jsonGraph.json !== null);
  const lastRepository = useLastRepository(source.repository);
  return {
    screen: fileReload.reload ? 'form' : screen,
    repository: source.repository,
    lastRepository,
    fileName: jsonGraph.json?.name ?? '',
    fileLost: fileReload.lost,
    retry: source.retry,
    ...graphView(source.input, source.github, jsonGraph.json),
    ...useGraphActions(source, jsonGraph, fileReload.dismiss),
  };
}
