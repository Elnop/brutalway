import type { ReactElement } from 'react';
import { NO_LAYERS } from '#src/features/app/AppConfig.ts';
import type { AppInput } from '#src/features/app/AppTypes.ts';
import type { GraphAppContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { AppHeader } from '#src/features/app/components/presenters/AppHeader.tsx';
import { GraphStage } from '#src/features/app/components/presenters/GraphStage.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { TreePanel } from '#src/features/app/components/presenters/TreePanel.tsx';
import { useTargetEscape } from '#src/features/app/hooks/useTargetEscape.ts';
import { useGraphView } from '#src/features/app/hooks/useGraphView.ts';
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

type GraphViewProps = { app: GraphAppContainerProps };

function appInput(app: GraphAppContainerProps): AppInput {
  return {
    graph: app.graph,
    title: app.title ?? app.graph.repo.label,
    scope: app.layers ?? NO_LAYERS,
    ...(app.link === undefined ? {} : { link: app.link }),
  };
}

function GraphView({ app }: GraphViewProps): ReactElement {
  const view = useGraphView(appInput(app));
  const { chrome, dispatch } = view;
  useTargetEscape(view.state.target !== null || view.state.picking, dispatch);
  return (
    <div className="bg-app">
      <AppHeader header={chrome.header} trail={chrome.trail} slots={app} onAction={dispatch} />
      <div className="bg-body">
        {view.state.showTree && <TreePanel tree={chrome.tree} onAction={dispatch} />}
        <GraphStage
          scene={view.scene}
          chrome={chrome}
          state={view.state}
          actions={view.actions}
          onAction={dispatch}
          onBudgetChange={view.onBudgetChange}
        />
        {view.state.showInfo && (
          <InfoPanel info={chrome.info} sources={app.sources} onAction={dispatch} />
        )}
      </div>
    </div>
  );
}

export function GraphAppContainer(props: GraphAppContainerProps): ReactElement {
  return <GraphView key={keyOf(props.graph)} app={props} />;
}
