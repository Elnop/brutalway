import { HOT_MAX_BOXES, HOT_REST_KEY } from '#src/features/app/configs/AppConfig.ts';
import type { HotGroup, Neighbour, SideBox } from '#src/features/app/AppTypes.ts';

export function restKey(prefix: string): string {
  return prefix === '' ? HOT_REST_KEY : `${prefix}/${HOT_REST_KEY}`;
}

export function fileBox(neighbour: Neighbour): SideBox {
  return { kind: 'file', file: neighbour.file, typeOnly: neighbour.typeOnly };
}

function membersOf(group: HotGroup): number[] {
  if (group.parts.length === 0) {
    return group.files.map((neighbour) => neighbour.file);
  }
  return group.parts.flatMap(membersOf);
}

export function groupBox(group: HotGroup): SideBox {
  const { key, label, count, typeOnly, openable } = group;
  return {
    kind: 'group',
    key,
    label,
    count,
    typeOnly,
    openable,
    members: membersOf(group),
    excludes: [],
  };
}

export function filesWithRest(files: Neighbour[], key: string): SideBox[] {
  const rest = files.slice(HOT_MAX_BOXES - 1);
  const restGroup: SideBox = {
    kind: 'group',
    key: restKey(key),
    label: `+ ${rest.length} fichiers`,
    count: rest.length,
    typeOnly: rest.filter((neighbour) => neighbour.typeOnly).length,
    openable: false,
    members: rest.map((neighbour) => neighbour.file),
    excludes: [],
  };
  return [...files.slice(0, HOT_MAX_BOXES - 1).map(fileBox), restGroup];
}
