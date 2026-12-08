import type { ReactElement } from 'react';
import type { HotDrawing, HotView } from '#src/features/app/AppTypes.ts';
import { HotFileCard } from '#src/features/app/components/presenters/HotFileCard.tsx';

type HotCentreProps = { view: HotView; file: number; rect: HotDrawing['centre'] };

export function HotCentre({ view, file, rect }: HotCentreProps): ReactElement {
  const held = view.selected === file ? ' bg-hot-held' : '';
  return (
    <HotFileCard
      graph={view.graph}
      file={file}
      rect={rect}
      className="bg-hot-centre bg-hot-press"
      tone={`bg-hot-core${held}`}
      onSelect={view.handlers.onSelect}
    />
  );
}
