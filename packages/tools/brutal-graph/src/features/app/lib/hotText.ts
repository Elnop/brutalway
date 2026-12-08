import { HOT_CHAR_WIDTH, HOT_TEXT_PAD } from '#src/features/app/AppConfig.ts';
import type { GroupSideBox } from '#src/features/app/AppTypes.ts';

const ELLIPSIS = '…';
const REST_SUFFIX = '+';

export function charsFor(width: number, reserved = 0): number {
  return Math.max(1, Math.floor((width - 2 * HOT_TEXT_PAD - reserved) / HOT_CHAR_WIDTH));
}

export function clipEnd(text: string, chars: number): string {
  const letters = Array.from(text);
  return letters.length <= chars ? text : `${letters.slice(0, chars - 1).join('')}${ELLIPSIS}`;
}

export function clipStart(text: string, chars: number): string {
  const letters = Array.from(text);
  return letters.length <= chars
    ? text
    : `${ELLIPSIS}${letters.slice(letters.length - (chars - 1)).join('')}`;
}

export function groupCaption(box: GroupSideBox, chars: number): string {
  const isRest = box.key === REST_SUFFIX || box.key.endsWith(`/${REST_SUFFIX}`);
  if (isRest) {
    return clipEnd(box.label, chars);
  }
  const suffix = ` · ${box.count}`;
  const room = chars - suffix.length;
  const clip = box.label === box.key ? clipStart : clipEnd;
  return `${clip(box.label, room)}${suffix}`;
}

export function typeCaption(count: number): string {
  return `dont ${count} type`;
}
