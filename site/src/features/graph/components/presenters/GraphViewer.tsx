import { GraphApp } from 'brutal-graph/app';
import type { Graph } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';

type GraphViewerProps = {
  graph: Graph;
  sources: SourceProvider;
  warning: string | null;
  viewKey: string;
};

export function GraphViewer({ graph, sources, warning, viewKey }: GraphViewerProps) {
  return (
    <>
      {warning !== null && (
        <p className="graph-warning" role="status">
          {warning}
        </p>
      )}
      <div className="graph-viewer">
        <GraphApp
          key={`${viewKey}:${graph.repo.url}@${graph.repo.commit}`}
          graph={graph}
          sources={sources}
          title={graph.repo.label}
        />
      </div>
    </>
  );
}
