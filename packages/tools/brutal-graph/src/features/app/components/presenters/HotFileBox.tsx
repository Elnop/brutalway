import type { ReactElement } from 'react';
import type { FileSideBox, HotBox, HotView } from '#src/features/app/AppTypes.ts';
import { HotFileCard } from '#src/features/app/components/presenters/HotFileCard.tsx';
import { isHeld } from '#src/features/app/lib/isHeld.ts';

type HotFileBoxProps = { view: HotView; item: HotBox; box: FileSideBox };

export function HotFileBox({ view, item, box }: HotFileBoxProps): ReactElement {
  const type = box.typeOnly ? 'bg-hot-type' : '';
  const held = isHeld(box, view.selected) ? 'bg-hot-held' : '';
  return (
    <HotFileCard
      graph={view.graph}
      file={box.file}
      rect={item}
      className="bg-hot-box bg-hot-file bg-hot-press"
      tone={`${type} ${held}`}
      onSelect={view.handlers.onSelect}
    />
  );
}
