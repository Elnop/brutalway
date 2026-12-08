import {
  HOT_BOX_WIDTH,
  HOT_CENTRE_HEIGHT,
  HOT_CENTRE_WIDTH,
  HOT_COLUMN_GAP,
  HOT_MARGIN,
  HOT_ROW_GAP,
  HOT_STROKE_MIN,
  HOT_STROKE_RANGE,
} from '#src/features/app/AppConfig.ts';
import type { HotBox, HotDrawing, SideBox } from '#src/features/app/AppTypes.ts';
import { boxCount, boxHeight, columnHeight } from '#src/features/app/lib/hotSize.ts';

type Column = { side: HotBox['side']; boxes: SideBox[]; x: number; top: number };

function strokeOf(count: number, maxCount: number): number {
  return HOT_STROKE_MIN + HOT_STROKE_RANGE * Math.sqrt(count / maxCount);
}

function stacked(column: Column, maxCount: number): HotBox[] {
  const placed: HotBox[] = [];
  let y = column.top;
  for (const box of column.boxes) {
    const h = boxHeight(box);
    const stroke = strokeOf(boxCount(box), maxCount);
    placed.push({ side: column.side, box, x: column.x, y, w: HOT_BOX_WIDTH, h, stroke });
    y += h + HOT_ROW_GAP;
  }
  return placed;
}

function topOf(inner: number, boxes: SideBox[]): number {
  return HOT_MARGIN + (inner - columnHeight(boxes)) / 2;
}

function columnsOf(left: SideBox[], right: SideBox[], inner: number): [Column, Column] {
  const rightX = HOT_MARGIN + HOT_BOX_WIDTH + HOT_COLUMN_GAP + HOT_CENTRE_WIDTH + HOT_COLUMN_GAP;
  return [
    { side: 'out', boxes: left, x: HOT_MARGIN, top: topOf(inner, left) },
    { side: 'in', boxes: right, x: rightX, top: topOf(inner, right) },
  ];
}

export function hotLayout(left: SideBox[], right: SideBox[]): HotDrawing {
  const maxCount = Math.max(1, ...left.map(boxCount), ...right.map(boxCount));
  const inner = Math.max(columnHeight(left), columnHeight(right), HOT_CENTRE_HEIGHT);
  const [leftColumn, rightColumn] = columnsOf(left, right, inner);
  const centreX = HOT_MARGIN + HOT_BOX_WIDTH + HOT_COLUMN_GAP;
  return {
    centre: {
      x: centreX,
      y: HOT_MARGIN + (inner - HOT_CENTRE_HEIGHT) / 2,
      w: HOT_CENTRE_WIDTH,
      h: HOT_CENTRE_HEIGHT,
    },
    boxes: [...stacked(leftColumn, maxCount), ...stacked(rightColumn, maxCount)],
    width: rightColumn.x + HOT_BOX_WIDTH + HOT_MARGIN,
    height: inner + 2 * HOT_MARGIN,
  };
}
