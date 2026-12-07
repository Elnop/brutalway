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
import { SettingsPanel } from '#src/features/app/components/presenters/SettingsPanel.tsx';
import { SceneViewport } from '#src/features/app/components/presenters/SceneViewport.tsx';
import { usePanZoom } from '#src/features/app/hooks/usePanZoom.ts';
import { useStageFrame } from '#src/features/app/hooks/useStageFrame.ts';
import { isFloating } from '#src/features/app/lib/isFloating.ts';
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
  const section = useRef<HTMLElement>(null);
  const pan = usePanZoom(scene.fit, fitKey(state), { overlay, floating: isFloating(state) });
  useStageFrame({ stage: section, overlay }, state, onAction);
  return (
    <section ref={section} aria-label="Graphe" className="bg-graph">
      <SceneViewport model={scene.model} pan={pan} actions={actions} />
      <FloatingToggles showTree={state.showTree} showInfo={state.showInfo} onAction={onAction} />
      <SettingsPanel
        treeShown={state.showTree}
        chrome={chrome}
        zoom={zoomState(scene, pan.view, pan.controls)}
        onAction={onAction}
      />
      <ControlOverlay overlayRef={overlay} legend={chrome.legend} />
    </section>
  );
}
