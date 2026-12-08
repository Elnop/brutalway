import type { SideBox } from '#src/features/app/AppTypes.ts';

export function isTypeBox(box: SideBox): boolean {
  if (box.kind === 'file') {
    return box.typeOnly;
  }
  return box.kind === 'group' && box.typeOnly === box.count;
}
