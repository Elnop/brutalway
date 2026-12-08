import {
  HOT_BOX_HEIGHT,
  HOT_FRAME_HEADER,
  HOT_FRAME_PAD,
  HOT_LINE_EXTRA,
  HOT_ROW_GAP,
} from '#src/features/app/configs/AppConfig.ts';
import type { SideBox } from '#src/features/app/AppTypes.ts';

export function boxCount(box: SideBox): number {
  if (box.kind === 'file') {
    return 1;
  }
  if (box.kind === 'group') {
    return box.count;
  }
  return box.children.reduce((total, child) => total + boxCount(child), 0);
}

export function boxHeight(box: SideBox): number {
  if (box.kind === 'group') {
    return box.excludes.length > 0 && box.typeOnly > 0
      ? HOT_BOX_HEIGHT + HOT_LINE_EXTRA
      : HOT_BOX_HEIGHT;
  }
  if (box.kind === 'file') {
    return HOT_BOX_HEIGHT;
  }
  const rows = box.children.reduce((total, child) => total + boxHeight(child) + HOT_ROW_GAP, 0);
  return HOT_FRAME_HEADER + rows + HOT_FRAME_PAD;
}

export function columnHeight(boxes: SideBox[]): number {
  const heights = boxes.reduce((total, box) => total + boxHeight(box), 0);
  return heights + HOT_ROW_GAP * Math.max(0, boxes.length - 1);
}
