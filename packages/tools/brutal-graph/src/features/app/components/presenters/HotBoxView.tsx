import type { ReactElement } from 'react';
import type { HotBox, HotView, OpenSideBox } from '#src/features/app/AppTypes.ts';
import { HotFileBox } from '#src/features/app/components/presenters/HotFileBox.tsx';
import { HotFrame } from '#src/features/app/components/presenters/HotFrame.tsx';
import { HotGroupBox } from '#src/features/app/components/presenters/HotGroupBox.tsx';
import { hotBoxKey } from '#src/features/app/lib/hotBoxKey.ts';
import { hotChildren } from '#src/features/app/lib/hotChildren.ts';
import { isHeld } from '#src/features/app/lib/isHeld.ts';

type HotBoxViewProps = { view: HotView; item: HotBox };

type HotOpenBoxProps = { view: HotView; item: HotBox; box: OpenSideBox };

function HotOpenBox({ view, item, box }: HotOpenBoxProps): ReactElement {
  return (
    <HotFrame item={item} box={box} onClose={() => view.handlers.onClose(item.side, box.key)}>
      {hotChildren(item).map((child) => (
        <HotBoxView key={hotBoxKey(child)} view={view} item={child} />
      ))}
    </HotFrame>
  );
}

export function HotBoxView({ view, item }: HotBoxViewProps): ReactElement {
  const { box } = item;
  if (box.kind === 'file') {
    return <HotFileBox view={view} item={item} box={box} />;
  }
  if (box.kind === 'open') {
    return <HotOpenBox view={view} item={item} box={box} />;
  }
  return (
    <HotGroupBox
      item={item}
      box={box}
      held={isHeld(box, view.selected)}
      onOpen={() => view.handlers.onOpen(item.side, box.key)}
    />
  );
}
