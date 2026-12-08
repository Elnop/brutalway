import type { HotBox } from '#src/features/app/AppTypes.ts';

export function hotBoxKey(item: HotBox): string {
  const { box } = item;
  return `${item.side}:${box.kind === 'file' ? box.file : box.key}`;
}
