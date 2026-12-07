import { GraphError } from '@/features/graph/components/presenters/GraphError.tsx';
import { GraphLoading } from '@/features/graph/components/presenters/GraphLoading.tsx';
import type { PendingAnalysisState } from '@/features/graph/GraphTypes.ts';

type GraphScreenPendingProps = {
  analysis: PendingAnalysisState;
  onRetry: (() => void) | null;
};

export function GraphScreenPending({ analysis, onRetry }: GraphScreenPendingProps) {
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
          </div>
        </GraphError>
      )}
    </div>
  );
}
