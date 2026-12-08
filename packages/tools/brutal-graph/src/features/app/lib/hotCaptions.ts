import { HOT_COLUMN_GAP, HOT_MARGIN, HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { HotCaption, HotDrawing, SideBox } from '#src/features/app/AppTypes.ts';
import { boxCount } from '#src/features/app/lib/hotSize.ts';

function totalOf(boxes: SideBox[]): number {
  return boxes.reduce((total, box) => total + boxCount(box), 0);
}

export function hotCaptions(drawing: HotDrawing, left: SideBox[], right: SideBox[]): HotCaption[] {
  return [
    { text: `${HOT_TEXTS.imports} · ${totalOf(left)}`, x: HOT_MARGIN },
    {
      text: `${HOT_TEXTS.importedBy} · ${totalOf(right)}`,
      x: drawing.centre.x + drawing.centre.w + HOT_COLUMN_GAP,
    },
  ];
}
