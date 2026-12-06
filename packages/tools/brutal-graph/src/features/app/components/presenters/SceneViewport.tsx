import type { ReactElement } from 'react';
import type { SceneActions, SceneModel } from '#src/features/app/AppTypes.ts';
import { GraphScene } from '#src/features/app/components/presenters/GraphScene.tsx';
import type { usePanZoom } from '#src/features/app/hooks/usePanZoom.ts';
import { dotSize } from '#src/features/app/lib/dotSize.ts';

type SceneViewportProps = {
  model: SceneModel;
  pan: ReturnType<typeof usePanZoom>;
  actions: SceneActions;
};

export function SceneViewport({ model, pan, actions }: SceneViewportProps): ReactElement {
  const { view, viewport, stage, handlers } = pan;
  const dot = `${dotSize(view.zoom)}px`;
  return (
    <div
      ref={viewport}
      className="bg-viewport"
      style={{
        backgroundSize: `${dot} ${dot}`,
        backgroundPosition: `${view.panX}px ${view.panY}px`,
      }}
      onClick={() => actions.onSelect(null)}
      {...handlers}
    >
      <GraphScene model={model} view={view} stageRef={stage} actions={actions} />
    </div>
  );
}
