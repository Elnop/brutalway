import type { ReactElement } from 'react';
import type { GraphAppProps } from '#src/features/app/components/ComponentTypes.ts';
import { AppHeader } from '#src/features/app/components/presenters/AppHeader.tsx';
import { GraphStage } from '#src/features/app/components/presenters/GraphStage.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { TreePanel } from '#src/features/app/components/presenters/TreePanel.tsx';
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

type GraphViewProps = { app: GraphAppProps };

function GraphView({ app }: GraphViewProps): ReactElement {
  const { state, dispatch, scene, chrome, actions } = useGraphView(
    app.graph,
    app.title ?? app.graph.repo.label,
  );
  return (
    <div className="bg-app">
      <AppHeader header={chrome.header} trail={chrome.trail} slots={app} onAction={dispatch} />
      <div className="bg-body">
        {state.showTree && <TreePanel tree={chrome.tree} onAction={dispatch} />}
        <GraphStage
          scene={scene}
          chrome={chrome}
          state={state}
          actions={actions}
          onAction={dispatch}
        />
        {state.showInfo && (
          <InfoPanel info={chrome.info} sources={app.sources} onAction={dispatch} />
        )}
      </div>
    </div>
  );
}

export function GraphAppContainer(props: GraphAppProps): ReactElement {
  return <GraphView key={keyOf(props.graph)} app={props} />;
}
