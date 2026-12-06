import type { ReactElement } from 'react';
import type { SceneActions, SceneView } from '#src/features/app/AppTypes.ts';
import { GraphScene } from '#src/features/app/components/presenters/GraphScene.tsx';
import { usePanZoom } from '#src/features/app/hooks/usePanZoom.ts';
import { dotSize } from '#src/features/app/lib/dotSize.ts';

type SceneViewportProps = { scene: SceneView; fitKey: string; actions: SceneActions };

export function SceneViewport({ scene, fitKey, actions }: SceneViewportProps): ReactElement {
  const { view, viewport, stage, handlers } = usePanZoom(scene.fit, fitKey);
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
      <GraphScene model={scene.model} view={view} stageRef={stage} actions={actions} />
    </div>
  );
}
