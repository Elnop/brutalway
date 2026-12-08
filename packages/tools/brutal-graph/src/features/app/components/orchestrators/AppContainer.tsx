import { useRef } from 'react';
import type { ReactElement } from 'react';
import { NO_LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { AppInput } from '#src/features/app/AppTypes.ts';
import type { AppContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { AppHeader } from '#src/features/app/components/presenters/AppHeader.tsx';
import { GraphBody } from '#src/features/app/components/presenters/GraphBody.tsx';
import { useTargetEscape } from '#src/features/app/hooks/useTargetEscape.ts';
import { useExportMenu } from '#src/features/app/hooks/useExportMenu.ts';
import { useGraphView } from '#src/features/app/hooks/useGraphView.ts';
import { viewExport } from '#src/features/app/lib/viewExport.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const graphKeys = new WeakMap<Graph, number>();
const graphCount = { last: 0 };

function keyOf(graph: Graph): string {
  const known = graphKeys.get(graph);
  if (known !== undefined) {
    return String(known);
  }
  graphCount.last += 1;
  graphKeys.set(graph, graphCount.last);
  return String(graphCount.last);
}

type GraphViewProps = { app: AppContainerProps };

function appInput(app: AppContainerProps): AppInput {
  return {
    graph: app.graph,
    title: app.title ?? app.graph.repo.label,
    scope: app.layers ?? NO_LAYERS,
    ...(app.exportContext === undefined ? {} : { exportContext: app.exportContext }),
    ...(app.link === undefined ? {} : { link: app.link }),
  };
}

function GraphView({ app }: GraphViewProps): ReactElement {
  const input = appInput(app);
  const view = useGraphView(input);
  const exportRoot = useRef<HTMLDivElement>(null);
  const exporter = useExportMenu({ root: exportRoot, content: viewExport(input, view) });
  useTargetEscape(view.state, view.dispatch);
  return (
    <div className="bg-app">
      <AppHeader
        header={view.chrome.header}
        trail={view.chrome.trail}
        slots={app}
        exporter={{ menu: exporter, root: exportRoot }}
        onAction={view.dispatch}
      />
      {app.banner}
      <GraphBody view={view} sources={app.sources} />
    </div>
  );
}

export function AppContainer(props: AppContainerProps): ReactElement {
  return <GraphView key={keyOf(props.graph)} app={props} />;
}
