import type { ReactElement } from 'react';
import type { HotModel, HotView } from '#src/features/app/AppTypes.ts';
import { HotBoxView } from '#src/features/app/components/presenters/HotBoxView.tsx';
import { HotCaptionTexts } from '#src/features/app/components/presenters/HotCaptionTexts.tsx';
import { HotEdges } from '#src/features/app/components/presenters/HotEdges.tsx';
import { HotCentre } from '#src/features/app/components/presenters/HotCentre.tsx';
import { hotBoxKey } from '#src/features/app/lib/hotBoxKey.ts';
import { hotFrame } from '#src/features/app/lib/hotFrame.ts';

type HotColumnsProps = { view: HotView; model: HotModel };

export function HotColumns({ view, model }: HotColumnsProps): ReactElement | null {
  const { drawing, centre } = model;
  if (drawing === null || centre === null) {
    return null;
  }
  const frame = hotFrame(drawing);
  return (
    <div className="bg-drawing">
      <svg viewBox={frame.viewBox} style={frame.style}>
        <HotCaptionTexts drawing={drawing} left={model.left} right={model.right} />
        <HotEdges drawing={drawing} />
        <HotCentre view={view} file={centre} rect={drawing.centre} />
        {drawing.boxes.map((item) => (
          <HotBoxView key={hotBoxKey(item)} view={view} item={item} />
        ))}
      </svg>
    </div>
  );
}
