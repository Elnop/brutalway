import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

type GraphBackLinkProps = {
  label: string;
};

export function GraphBackLink({ label }: GraphBackLinkProps) {
  return (
    <span className="graph-back">
      <a href={GRAPH_ROUTE}>← New analysis</a>
      {label !== '' && <span className="graph-back-label">{label}</span>}
    </span>
  );
}
