import type { ReactElement, RefObject } from 'react';
import type { SceneActions, SceneModel, View } from '#src/features/app/AppTypes.ts';
import { CaretToggle } from '#src/features/app/components/presenters/CaretToggle.tsx';
import { EdgeLayer } from '#src/features/app/components/presenters/EdgeLayer.tsx';
import { FolderBox } from '#src/features/app/components/presenters/FolderBox.tsx';
import { ItemNode } from '#src/features/app/components/presenters/ItemNode.tsx';

type GraphSceneProps = {
  model: SceneModel;
  view: View;
  stageRef: RefObject<HTMLDivElement | null>;
  actions: SceneActions;
};

export function GraphScene({ model, view, stageRef, actions }: GraphSceneProps): ReactElement {
  const transform = `translate(${view.panX}px, ${view.panY}px) scale(${view.zoom})`;
  return (
    <div
      ref={stageRef}
      className="bg-stage"
      style={{ width: model.width, height: model.height, transform }}
    >
      {model.boxes.map((box) => (
        <FolderBox key={box.key} box={box} actions={actions} />
      ))}
      <EdgeLayer lines={model} width={model.width} height={model.height} />
      {model.nodes.map((node) => (
        <ItemNode key={node.key} node={node} actions={actions} />
      ))}
      {model.carets.map((caret) => (
        <CaretToggle key={caret.key} caret={caret} actions={actions} />
      ))}
    </div>
  );
}
