import { GraphCopyLink } from '@/features/graph/components/presenters/GraphCopyLink.tsx';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

type GraphScreenBarProps = {
  label: string;
  showCopyLink: boolean;
};

export function GraphScreenBar({ label, showCopyLink }: GraphScreenBarProps) {
  return (
    <header className="graph-screen-bar">
      <a href={GRAPH_ROUTE}>← New analysis</a>
      <span className="graph-screen-label">{label}</span>
      {showCopyLink && <GraphCopyLink />}
    </header>
  );
}
