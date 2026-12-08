import type { SideBox } from '#src/features/app/AppTypes.ts';

export function isHeld(box: SideBox, selected: number | null): boolean {
  if (selected === null) {
    return false;
  }
  if (box.kind === 'file') {
    return box.file === selected;
  }
  return box.kind === 'group' && box.members.includes(selected);
}
