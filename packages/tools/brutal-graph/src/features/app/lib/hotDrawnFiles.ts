import type { HotModel, SideBox } from '#src/features/app/AppTypes.ts';

function filesOf(box: SideBox): number[] {
  if (box.kind === 'file') {
    return [box.file];
  }
  return box.kind === 'open' ? box.children.flatMap(filesOf) : [];
}

export function hotDrawnFiles(model: HotModel): number[] {
  if (model.centre === null) {
    return [];
  }
  return [model.centre, ...model.left.flatMap(filesOf), ...model.right.flatMap(filesOf)];
}
