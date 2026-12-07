import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

export function GraphScreenBar() {
  return (
    <header className="graph-screen-bar">
      <a href={GRAPH_ROUTE}>← New analysis</a>
    </header>
  );
}
