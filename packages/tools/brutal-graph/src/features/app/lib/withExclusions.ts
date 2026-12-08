import { HOT_OTHERS_KEY, HOT_REST_KEY } from '#src/features/app/configs/AppConfig.ts';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { lastSegment } from '#src/features/app/lib/lastSegment.ts';

function isFolderKey(key: string): boolean {
  const name = lastSegment(key);
  return name !== '' && name !== HOT_OTHERS_KEY && name !== HOT_REST_KEY;
}

function namesUnder(key: string, keys: string[]): string[] {
  return keys
    .filter((other) => other.startsWith(`${key}/`))
    .map((other) => other.slice(key.length + 1));
}

export function withExclusions(boxes: SideBox[]): SideBox[] {
  const keys = boxes.flatMap((box) => (box.kind === 'file' ? [] : [box.key])).filter(isFolderKey);
  return boxes.map((box) =>
    box.kind === 'group' && isFolderKey(box.key)
      ? { ...box, excludes: namesUnder(box.key, keys) }
      : box,
  );
}
