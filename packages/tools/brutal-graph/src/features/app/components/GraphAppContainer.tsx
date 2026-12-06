import { useMemo, useReducer } from 'react';
import type { ActionDispatch, ReactElement } from 'react';
import type {
  GraphAppProps,
  SceneActions,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { SceneViewport } from '#src/features/app/components/presenters/SceneViewport.tsx';
import { fitKey } from '#src/features/app/lib/fitKey.ts';
import { sceneView } from '#src/features/app/lib/sceneView.ts';
import { initialViewState, viewReducer } from '#src/features/app/lib/viewReducer.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type GraphViewProps = { graph: Graph };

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

function sceneActions(dispatch: ActionDispatch<[ViewAction]>): SceneActions {
  return {
    onSelect: (key) => dispatch({ type: 'select', key }),
    onEnter: (key) => dispatch({ type: 'enter', key }),
    onExpand: (path) => dispatch({ type: 'expand', path }),
    onCollapse: (path) => dispatch({ type: 'collapse', path }),
  };
}

function GraphView({ graph }: GraphViewProps): ReactElement {
  const [state, dispatch] = useReducer(
    (current: ViewState, action: ViewAction) => viewReducer(graph, current, action),
    undefined,
    initialViewState,
  );
  const scene = useMemo(() => sceneView(graph, state), [graph, state]);
  const actions = useMemo(() => sceneActions(dispatch), []);
  return (
    <section aria-label="Graphe" className="bg-app">
      <SceneViewport scene={scene} fitKey={fitKey(state)} actions={actions} />
    </section>
  );
}

export function GraphAppContainer({ graph }: GraphAppProps): ReactElement {
  return <GraphView key={keyOf(graph)} graph={graph} />;
}
