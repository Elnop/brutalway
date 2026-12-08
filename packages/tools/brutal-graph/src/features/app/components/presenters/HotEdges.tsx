import type { ReactElement } from 'react';
import type { HotDrawing } from '#src/features/app/AppTypes.ts';
import { hotBoxKey } from '#src/features/app/lib/hotBoxKey.ts';
import { hotEdgePath } from '#src/features/app/lib/hotEdgePath.ts';

type HotEdgesProps = { drawing: HotDrawing };

export function HotEdges({ drawing }: HotEdgesProps): ReactElement {
  return (
    <>
      {drawing.boxes.map((item) => (
        <path
          key={hotBoxKey(item)}
          className="bg-hot-edge"
          strokeWidth={item.stroke}
          d={hotEdgePath(drawing.centre, item)}
        />
      ))}
    </>
  );
}
