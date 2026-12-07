import type { FolderBadge } from '#src/features/app/AppTypes.ts';

export function mergedBadge(
  first: FolderBadge | null,
  second: FolderBadge | null,
): FolderBadge | null {
  if (first === null || second === null) {
    return first ?? second;
  }
  const texts = [first.text, second.text].filter((text) => text !== undefined);
  return { ...first, ...(texts.length === 0 ? {} : { text: texts.join(' · ') }) };
}
