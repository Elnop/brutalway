import { GraphApp } from 'brutal-graph/app';
import { GraphError } from '@/features/graph/components/presenters/GraphError.tsx';
import { GraphLoading } from '@/features/graph/components/presenters/GraphLoading.tsx';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';

type GraphResultProps = {
  analysis: AnalysisState;
};

export function GraphResult({ analysis }: GraphResultProps) {
  if (analysis.status === 'loading') {
    return <GraphLoading done={analysis.done} total={analysis.total} />;
  }
  if (analysis.status === 'error') {
    return <GraphError message={analysis.message} cliHint={analysis.cliHint} />;
  }
  if (analysis.status === 'idle') return null;
  return (
    <div className="graph-viewer">
      <GraphApp
        key={`${analysis.graph.repo.url}@${analysis.graph.repo.commit}`}
        graph={analysis.graph}
        sources={analysis.sources}
        title={analysis.graph.repo.label}
      />
    </div>
  );
}
