import { HOT_CHEVRON_SPACE } from '#src/features/app/configs/AppConfig.ts';
import type { OpenSideBox } from '#src/features/app/AppTypes.ts';
import { boxCount } from '#src/features/app/lib/hotSize.ts';
import { charsFor, clipStart } from '#src/features/app/lib/hotText.ts';

export function hotFrameCaption(box: OpenSideBox, width: number): string {
  const suffix = ` · ${boxCount(box)}`;
  return `${clipStart(box.label, charsFor(width, HOT_CHEVRON_SPACE) - suffix.length)}${suffix}`;
}
