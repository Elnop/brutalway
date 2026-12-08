import type { ReactElement } from 'react';
import { HOT_TEXT_PAD, HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { GroupSideBox, HotBox } from '#src/features/app/AppTypes.ts';
import { HotText } from '#src/features/app/components/presenters/HotText.tsx';
import { groupLines } from '#src/features/app/lib/groupLines.ts';
import { charsFor } from '#src/features/app/lib/hotText.ts';
import { isTypeBox } from '#src/features/app/lib/isTypeBox.ts';
import { isActivationKey } from '#src/features/app/lib/isActivationKey.ts';

type HotGroupBoxProps = { item: HotBox; box: GroupSideBox; held: boolean; onOpen: () => void };

type HotGroupTextsProps = { item: HotBox; box: GroupSideBox };

function HotGroupTexts({ item, box }: HotGroupTextsProps): ReactElement {
  const lines = groupLines(box, charsFor(item.w));
  return (
    <>
      {lines.map((line, index) => (
        <HotText
          key={line}
          className={index === 0 ? 'bg-hot-name' : 'bg-hot-sub'}
          x={item.x + HOT_TEXT_PAD}
          y={item.y + (item.h * (index + 1)) / (lines.length + 1)}
        >
          {line}
        </HotText>
      ))}
    </>
  );
}

export function HotGroupBox({ item, box, held, onOpen }: HotGroupBoxProps): ReactElement {
  const dashed = isTypeBox(box) ? ['bg-hot-type'] : [];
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
        className={['bg-hot-rect', ...dashed, ...(held ? ['bg-hot-held'] : [])].join(' ')}
        x={item.x}
        y={item.y}
        width={item.w}
        height={item.h}
      />
      <HotGroupTexts item={item} box={box} />
    </g>
  );
}
