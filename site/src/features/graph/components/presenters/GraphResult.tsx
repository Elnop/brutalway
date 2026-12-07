import { GraphError } from '@/features/graph/components/presenters/GraphError.tsx';
import { GraphLoading } from '@/features/graph/components/presenters/GraphLoading.tsx';
import { GraphViewer } from '@/features/graph/components/presenters/GraphViewer.tsx';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';

type GraphResultProps = {
  analysis: AnalysisState;
  viewKey: string;
};

export function GraphResult({ analysis, viewKey }: GraphResultProps) {
  if (analysis.status === 'loading') {
    return <GraphLoading done={analysis.done} total={analysis.total} />;
  }
  if (analysis.status === 'reading') {
    return (
      <p className="graph-status" role="status">
        Reading file…
      </p>
    );
  }
  if (analysis.status === 'error') {
    return <GraphError message={analysis.message} cliHint={analysis.cliHint} />;
  }
  if (analysis.status === 'idle') return null;
  return (
    <GraphViewer
      graph={analysis.graph}
      sources={analysis.sources}
      warning={analysis.warning}
      viewKey={viewKey}
    />
  );
}
