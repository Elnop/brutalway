import type { ReactElement } from 'react';
import {
  HOT_NAME_LINE,
  HOT_SUB_LINE,
  HOT_TEXT_PAD,
  HOT_TEXTS,
} from '#src/features/app/AppConfig.ts';
import type { GroupSideBox, HotBox } from '#src/features/app/AppTypes.ts';
import { HotText } from '#src/features/app/components/presenters/HotText.tsx';
import { charsFor, groupCaption, typeCaption } from '#src/features/app/lib/hotText.ts';
import { isActivationKey } from '#src/features/app/lib/isActivationKey.ts';

type HotGroupBoxProps = { item: HotBox; box: GroupSideBox; held: boolean; onOpen: () => void };

type HotGroupTextsProps = { item: HotBox; box: GroupSideBox };

function HotGroupTexts({ item, box }: HotGroupTextsProps): ReactElement {
  const x = item.x + HOT_TEXT_PAD;
  const nameLine = box.typeOnly > 0 ? HOT_NAME_LINE : 0.5;
  return (
    <>
      <HotText className="bg-hot-name" x={x} y={item.y + item.h * nameLine}>
        {groupCaption(box, charsFor(item.w))}
      </HotText>
      {box.typeOnly > 0 && (
        <HotText className="bg-hot-sub" x={x} y={item.y + item.h * HOT_SUB_LINE}>
          {typeCaption(box.typeOnly)}
        </HotText>
      )}
    </>
  );
}

export function HotGroupBox({ item, box, held, onOpen }: HotGroupBoxProps): ReactElement {
  return (
    <g
      className={`bg-hot-box bg-hot-group${box.openable ? ' bg-hot-press' : ''}`}
      role={box.openable ? 'button' : undefined}
      tabIndex={box.openable ? 0 : undefined}
      aria-label={box.openable ? `${HOT_TEXTS.open} ${box.label}` : undefined}
      onClick={box.openable ? onOpen : undefined}
      onKeyDown={(event) => box.openable && isActivationKey(event.key) && onOpen()}
    >
      <rect
        className={`bg-hot-rect${held ? ' bg-hot-held' : ''}`}
        x={item.x}
        y={item.y}
        width={item.w}
        height={item.h}
      />
      <HotGroupTexts item={item} box={box} />
    </g>
  );
}
