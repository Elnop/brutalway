import type { ReactElement } from 'react';
import type { GraphAppProps, SourceProvider } from '#src/features/app/AppTypes.ts';
import { AppHeader } from '#src/features/app/components/presenters/AppHeader.tsx';
import { FolderTrail } from '#src/features/app/components/presenters/FolderTrail.tsx';
import { GraphStage } from '#src/features/app/components/presenters/GraphStage.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { TreePanel } from '#src/features/app/components/presenters/TreePanel.tsx';
import { useGraphView } from '#src/features/app/hooks/useGraphView.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type GraphViewProps = {
  graph: Graph;
  sources: SourceProvider | undefined;
  title: string | undefined;
};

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

function GraphView({ graph, sources, title }: GraphViewProps): ReactElement {
  const { state, dispatch, scene, chrome, actions } = useGraphView(graph, title ?? graph.tool.name);
  return (
    <div className="bg-app">
      <AppHeader header={chrome.header} onAction={dispatch} />
      <FolderTrail trail={chrome.trail} onAction={dispatch} />
      <div className="bg-body">
        {state.showTree && <TreePanel tree={chrome.tree} onAction={dispatch} />}
        <GraphStage
          scene={scene}
          chrome={chrome}
          state={state}
          actions={actions}
          onAction={dispatch}
        />
        {state.showInfo && <InfoPanel info={chrome.info} sources={sources} onAction={dispatch} />}
      </div>
    </div>
  );
}

export function GraphAppContainer({ graph, sources, title }: GraphAppProps): ReactElement {
  return <GraphView key={keyOf(graph)} graph={graph} sources={sources} title={title} />;
}
