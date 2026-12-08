import type { ReactElement } from 'react';
import type { HotBox, HotDrawing } from '#src/features/app/AppTypes.ts';
import { hotBoxKey } from '#src/features/app/lib/hotBoxKey.ts';
import { hotEdgePath } from '#src/features/app/lib/hotEdgePath.ts';

type HotEdgesProps = { drawing: HotDrawing };

function isTypeEdge(item: HotBox): boolean {
  const { box } = item;
  if (box.kind === 'file') {
    return box.typeOnly;
  }
  return box.kind === 'group' && box.typeOnly === box.count;
}

export function HotEdges({ drawing }: HotEdgesProps): ReactElement {
  return (
    <>
      {drawing.boxes.map((item) => (
        <path
          key={hotBoxKey(item)}
          className={`bg-hot-edge${isTypeEdge(item) ? ' bg-hot-type' : ''}`}
          strokeWidth={item.stroke}
          d={hotEdgePath(drawing.centre, item)}
        />
      ))}
    </>
  );
}
