import { useRef } from 'react';
import type { ReactElement } from 'react';
import type {
  AppChrome,
  SceneActions,
  SceneView,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { ControlOverlay } from '#src/features/app/components/presenters/ControlOverlay.tsx';
import { FloatingToggles } from '#src/features/app/components/presenters/FloatingToggles.tsx';
import { SceneViewport } from '#src/features/app/components/presenters/SceneViewport.tsx';
import { useElementSize } from '#src/features/app/hooks/useElementSize.ts';
import { usePanZoom } from '#src/features/app/hooks/usePanZoom.ts';
import { fitInsets } from '#src/features/app/lib/fitInsets.ts';
import { fitKey } from '#src/features/app/lib/fitKey.ts';
import { zoomState } from '#src/features/app/lib/zoomState.ts';

type GraphStageProps = {
  scene: SceneView;
  chrome: AppChrome;
  state: ViewState;
  actions: SceneActions;
  onAction: (action: ViewAction) => void;
};

export function GraphStage({
  scene,
  chrome,
  state,
  actions,
  onAction,
}: GraphStageProps): ReactElement {
  const overlay = useRef<HTMLDivElement>(null);
  const overlayHeight = useElementSize(overlay).h;
  const insets = fitInsets(overlayHeight, !state.showTree || !state.showInfo);
  const pan = usePanZoom(scene.fit, fitKey(state), insets);
  return (
    <section aria-label="Graphe" className="bg-graph">
      <SceneViewport model={scene.model} pan={pan} actions={actions} />
      <FloatingToggles showTree={state.showTree} showInfo={state.showInfo} onAction={onAction} />
      <ControlOverlay
        overlayRef={overlay}
        depth={chrome.depth}
        zoom={zoomState(scene, pan.view, pan.controls)}
        legend={chrome.legend}
        onAction={onAction}
      />
    </section>
  );
}
