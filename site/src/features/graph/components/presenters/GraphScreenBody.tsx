import { GraphScreenPending } from '@/features/graph/components/presenters/GraphScreenPending.tsx';
import { GraphViewer } from '@/features/graph/components/presenters/GraphViewer.tsx';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { sourceLabel } from '@/features/graph/lib/sourceLabel.ts';
import type { GraphScreen as Screen } from '@/shared/features/graph-route/GraphRouteTypes.ts';

type GraphScreenBodyProps = {
  screen: Screen;
  repository: string;
  fileName: string;
  analysis: AnalysisState;
  viewKey: string;
  onRetry: (() => void) | null;
};

export function GraphScreenBody({
  screen,
  repository,
  fileName,
  analysis,
  viewKey,
  onRetry,
}: GraphScreenBodyProps) {
  if (analysis.status === 'ready') {
    return (
      <GraphViewer
        graph={analysis.graph}
        sources={analysis.sources}
        viewKey={viewKey}
        title={screen === 'repository' ? repository : analysis.graph.repo.label}
        label={sourceLabel(screen, fileName, analysis.graph.repo.commit)}
        showCopyLink={screen === 'repository'}
      />
    );
  }
  return <GraphScreenPending analysis={analysis} onRetry={onRetry} />;
}
