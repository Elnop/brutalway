import type { ReactElement, ReactNode } from 'react';
import {
  HOT_CHEVRON_SPACE,
  HOT_FRAME_HEADER,
  HOT_TEXT_PAD,
  HOT_TEXTS,
} from '#src/features/app/configs/AppConfig.ts';
import type { HotBox, OpenSideBox } from '#src/features/app/AppTypes.ts';
import { HotText } from '#src/features/app/components/presenters/HotText.tsx';
import { hotFrameCaption } from '#src/features/app/lib/hotFrameCaption.ts';
import { isActivationKey } from '#src/features/app/lib/isActivationKey.ts';

type HotFrameProps = { item: HotBox; box: OpenSideBox; onClose: () => void; children: ReactNode };

type HotFrameHeadProps = { item: HotBox; box: OpenSideBox; onClose: () => void };

type HotFrameTitleProps = { item: HotBox; box: OpenSideBox };

function HotFrameTitle({ item, box }: HotFrameTitleProps): ReactElement {
  const middle = item.y + HOT_FRAME_HEADER / 2;
  return (
    <>
      <HotText className="bg-hot-chevron" x={item.x + HOT_TEXT_PAD} y={middle}>
        ‹
      </HotText>
      <HotText className="bg-hot-title" x={item.x + HOT_TEXT_PAD + HOT_CHEVRON_SPACE} y={middle}>
        {hotFrameCaption(box, item.w)}
      </HotText>
    </>
  );
}

function HotFrameHead({ item, box, onClose }: HotFrameHeadProps): ReactElement {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${HOT_TEXTS.close} ${box.label}`}
      className="bg-hot-press"
      onClick={onClose}
      onKeyDown={(event) => isActivationKey(event.key) && onClose()}
    >
      <rect
        className="bg-hot-frame-head"
        x={item.x}
        y={item.y}
        width={item.w}
        height={HOT_FRAME_HEADER}
      />
      <HotFrameTitle item={item} box={box} />
    </g>
  );
}

export function HotFrame({ item, box, onClose, children }: HotFrameProps): ReactElement {
  return (
    <g className="bg-hot-box bg-hot-frame">
      <rect className="bg-hot-frame-rect" x={item.x} y={item.y} width={item.w} height={item.h} />
      <HotFrameHead item={item} box={box} onClose={onClose} />
      {children}
    </g>
  );
}
