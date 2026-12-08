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
import { useStepFocus } from '#src/features/app/hooks/useStepFocus.ts';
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
  onBudgetChange: (value: number | null) => void;
};

export function GraphStage(props: GraphStageProps): ReactElement {
  const overlay = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const pan = usePanZoom(props.scene.fit, fitKey(props.state, props.scene.focusPrunes), {
    overlay,
    floating: isFloating(props.state),
  });
  useStepFocus(props.scene, props.state.stepFocus, pan.controls.fitTo);
  useStageFrame({ stage: section, overlay }, props.state, props.onAction);
  return (
    <section ref={section} aria-label="Graphe" className="bg-graph">
      <SceneViewport model={props.scene.model} pan={pan} actions={props.actions} />
      <FloatingToggles showInfo={props.state.showInfo} onAction={props.onAction} />
      <SettingsPanel
        treeShown={props.state.showTree}
        chrome={props.chrome}
        zoom={zoomState(props.scene, pan.view, pan.controls)}
        onAction={props.onAction}
        onBudgetChange={props.onBudgetChange}
      />
      <ControlOverlay overlayRef={overlay} legend={props.chrome.legend} />
    </section>
  );
}
