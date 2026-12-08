import { HOT_MAX_BOXES } from '#src/features/app/AppConfig.ts';
import type { HotGroup, Neighbour, SideBox } from '#src/features/app/AppTypes.ts';

export function fileBox(neighbour: Neighbour): SideBox {
  return { kind: 'file', file: neighbour.file, typeOnly: neighbour.typeOnly };
}

export function groupBox(group: HotGroup): SideBox {
  const { key, label, count, typeOnly, openable } = group;
  return { kind: 'group', key, label, count, typeOnly, openable };
}

export function filesWithRest(files: Neighbour[], key: string): SideBox[] {
  const rest = files.slice(HOT_MAX_BOXES - 1);
  const restGroup: SideBox = {
    kind: 'group',
    key: key === '' ? '+' : `${key}/+`,
    label: `+ ${rest.length} fichiers`,
    count: rest.length,
    typeOnly: rest.filter((neighbour) => neighbour.typeOnly).length,
    openable: false,
  };
  return [...files.slice(0, HOT_MAX_BOXES - 1).map(fileBox), restGroup];
}
