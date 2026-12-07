import { GraphApp } from 'brutal-graph/app';
import type { Graph } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';
import { GraphCopyLink } from '@/features/graph/components/presenters/GraphCopyLink.tsx';
import { GraphBackLink } from '@/features/graph/components/presenters/GraphBackLink.tsx';

type GraphViewerProps = {
  graph: Graph;
  sources: SourceProvider;
  viewKey: string;
  title: string;
  label: string;
  showCopyLink: boolean;
};

export function GraphViewer({
  graph,
  sources,
  viewKey,
  title,
  label,
  showCopyLink,
}: GraphViewerProps) {
  return (
    <div className="graph-viewer">
      <GraphApp
        key={`${viewKey}:${graph.repo.url}@${graph.repo.commit}`}
        graph={graph}
        sources={sources}
        title={title}
        leading={<GraphBackLink label={label} />}
        trailing={showCopyLink ? <GraphCopyLink /> : undefined}
      />
    </div>
  );
}
