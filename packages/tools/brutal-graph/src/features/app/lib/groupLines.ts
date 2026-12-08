import { HOT_EXCLUDED_NAMES, HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { GroupSideBox } from '#src/features/app/AppTypes.ts';
import { clipEnd, groupCaption, typeCaption } from '#src/features/app/lib/hotText.ts';

function excludedCaption(names: string[]): string {
  const shown = names.slice(0, HOT_EXCLUDED_NAMES).join(', ');
  return `${HOT_TEXTS.excluding} ${shown}${names.length > HOT_EXCLUDED_NAMES ? '…' : ''}`;
}

export function groupLines(box: GroupSideBox, chars: number): string[] {
  return [
    groupCaption(box, chars),
    ...(box.excludes.length > 0 ? [clipEnd(excludedCaption(box.excludes), chars)] : []),
    ...(box.typeOnly > 0 ? [typeCaption(box.typeOnly)] : []),
  ];
}
