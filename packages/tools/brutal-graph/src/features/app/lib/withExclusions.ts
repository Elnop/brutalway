import type { SideBox } from '#src/features/app/AppTypes.ts';

function isFolderKey(key: string): boolean {
  return key !== '' && !key.includes('…') && !key.endsWith('+');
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
