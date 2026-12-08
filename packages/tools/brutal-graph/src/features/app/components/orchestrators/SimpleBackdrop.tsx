import { useMemo, useRef } from 'react';
import type { ReactElement } from 'react';
import { GraphScene } from '#src/features/app/components/presenters/GraphScene.tsx';
import { useElementSize } from '#src/features/app/hooks/useElementSize.ts';
import { backdropActions } from '#src/features/app/lib/backdropActions.ts';
import { backdropScene } from '#src/features/app/lib/backdropScene.ts';
import { backdropView } from '#src/features/app/lib/backdropView.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type SimpleBackdropProps = { graph: Graph };

export function SimpleBackdrop({ graph }: SimpleBackdropProps): ReactElement {
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const size = useElementSize(frame);
  const drawing = useMemo(
    () => ({ scene: backdropScene(graph), actions: backdropActions() }),
    [graph],
  );
  const ready = size.w > 0 && drawing.scene.model.nodes.length > 0;
  return (
    <div ref={frame} className="bg-backdrop" aria-hidden="true" inert>
      {ready && (
        <GraphScene
          model={drawing.scene.model}
          view={backdropView(drawing.scene.fit, size)}
          stageRef={stage}
          actions={drawing.actions}
        />
      )}
    </div>
  );
}
