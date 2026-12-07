import { GraphScreenBar } from '@/features/graph/components/presenters/GraphScreenBar.tsx';
import { GraphScreenBody } from '@/features/graph/components/presenters/GraphScreenBody.tsx';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { GraphWarning } from '@/features/graph/components/presenters/GraphWarning.tsx';
import { useFocusOnMount } from '@/features/graph/hooks/useFocusOnMount.ts';
import { barLabel } from '@/features/graph/lib/barLabel.ts';
import type { GraphScreen as Screen } from '@/shared/graph-route/GraphRouteTypes.ts';

type GraphScreenProps = {
  screen: Screen;
  repository: string;
  fileName: string;
  analysis: AnalysisState;
  viewKey: string;
  onRetry: (() => void) | null;
};

export function GraphScreen({
  screen,
  repository,
  fileName,
  analysis,
  viewKey,
  onRetry,
}: GraphScreenProps) {
  const focusRef = useFocusOnMount<HTMLElement>();
  const ready = analysis.status === 'ready' ? analysis : null;
  const label = barLabel(screen, repository, fileName, ready?.graph.repo.commit ?? null);
  return (
    <main className="graph-screen" ref={focusRef} tabIndex={-1} aria-label="Dependency graph">
      <GraphScreenBar label={label} showCopyLink={screen === 'repository'} />
      <GraphWarning message={ready?.warning ?? null} />
      <GraphScreenBody analysis={analysis} viewKey={viewKey} onRetry={onRetry} />
    </main>
  );
}
