import { GraphApp } from 'brutal-graph/app';
import type { Graph } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';

type GraphViewerProps = {
  graph: Graph;
  sources: SourceProvider;
  viewKey: string;
};

export function GraphViewer({ graph, sources, viewKey }: GraphViewerProps) {
  return (
    <div className="graph-viewer">
      <GraphApp
        key={`${viewKey}:${graph.repo.url}@${graph.repo.commit}`}
        graph={graph}
        sources={sources}
        title={graph.repo.label}
      />
    </div>
  );
}
