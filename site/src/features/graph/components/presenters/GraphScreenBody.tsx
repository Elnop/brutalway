import { GraphError } from '@/features/graph/components/presenters/GraphError.tsx';
import { GraphLoading } from '@/features/graph/components/presenters/GraphLoading.tsx';
import { GraphViewer } from '@/features/graph/components/presenters/GraphViewer.tsx';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

type GraphScreenBodyProps = {
  analysis: AnalysisState;
  viewKey: string;
  onRetry: (() => void) | null;
};

export function GraphScreenBody({ analysis, viewKey, onRetry }: GraphScreenBodyProps) {
  if (analysis.status === 'ready') {
    return <GraphViewer graph={analysis.graph} sources={analysis.sources} viewKey={viewKey} />;
  }
  return (
    <div className="graph-screen-center">
      {analysis.status === 'loading' && (
        <GraphLoading done={analysis.done} total={analysis.total} />
      )}
      {analysis.status === 'reading' && <p role="status">Reading file…</p>}
      {analysis.status === 'error' && (
        <GraphError message={analysis.message} cliHint={analysis.cliHint}>
          <div className="graph-screen-actions">
            {onRetry !== null && (
              <button type="button" onClick={onRetry}>
                Retry
              </button>
            )}
            <a href={GRAPH_ROUTE}>← New analysis</a>
          </div>
        </GraphError>
      )}
    </div>
  );
}
