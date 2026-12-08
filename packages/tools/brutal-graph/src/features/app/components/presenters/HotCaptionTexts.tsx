import type { ReactElement } from 'react';
import { HOT_CAPTION_Y } from '#src/features/app/configs/AppConfig.ts';
import type { HotDrawing, SideBox } from '#src/features/app/AppTypes.ts';
import { HotText } from '#src/features/app/components/presenters/HotText.tsx';
import { hotCaptions } from '#src/features/app/lib/hotCaptions.ts';

type HotCaptionTextsProps = { drawing: HotDrawing; left: SideBox[]; right: SideBox[] };

export function HotCaptionTexts({ drawing, left, right }: HotCaptionTextsProps): ReactElement {
  return (
    <>
      {hotCaptions(drawing, left, right).map((caption) => (
        <HotText key={caption.text} className="bg-hot-caption" x={caption.x} y={HOT_CAPTION_Y}>
          {caption.text}
        </HotText>
      ))}
    </>
  );
}
