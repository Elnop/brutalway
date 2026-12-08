import {
  ASPECT,
  BOX_PAD,
  BOX_TOP,
  COLUMN_GAP,
  HEADER,
  RANK_GAP,
  VGAP,
} from '#src/features/app/configs/AppConfig.ts';
import type {
  Arrangement,
  BoxContent,
  BoxSlot,
  Column,
  Size,
  StructNode,
} from '#src/features/app/AppTypes.ts';
import { chunkColumns } from '#src/features/app/lib/chunkColumns.ts';

type RankedColumn = Column<StructNode> & { rank: number };

function sizeOf(content: BoxContent, node: StructNode): Size {
  return content.sizes.get(node.key) ?? { w: 0, h: 0 };
}

function columnsOf(content: BoxContent, targetHeight: number): RankedColumn[] {
  return content.ranked.flatMap((nodes, rank) =>
    chunkColumns(nodes, (node) => sizeOf(content, node).h, targetHeight).map((column) => ({
      ...column,
      rank,
    })),
  );
}

function stackColumn(content: BoxContent, column: RankedColumn, x: number, top: number): BoxSlot[] {
  let y = top;
  return column.items.map((node) => {
    const size = sizeOf(content, node);
    const slot = { node, x, y, size, box: content.boxes.get(node.key) ?? null };
    y += size.h + VGAP;
    return slot;
  });
}

function columnLefts(content: BoxContent, columns: RankedColumn[]): number[] {
  const lefts: number[] = [];
  let left = 0;
  for (const [position, column] of columns.entries()) {
    const previous = columns[position - 1];
    if (previous !== undefined) {
      left += previous.rank === column.rank ? COLUMN_GAP : RANK_GAP;
    }
    lefts.push(left);
    left += Math.max(...column.items.map((node) => sizeOf(content, node).w));
  }
  return [...lefts, left];
}

export function arrangeColumns(content: BoxContent, targetHeight: number): Arrangement {
  const columns = columnsOf(content, targetHeight);
  const height = Math.max(0, ...columns.map((column) => column.h));
  const lefts = columnLefts(content, columns);
  const width = lefts.at(-1) ?? 0;
  const ratio = (width + 2 * BOX_PAD) / (height + HEADER + BOX_TOP + BOX_PAD);
  return {
    slots: columns.flatMap((column, position) =>
      stackColumn(content, column, lefts[position] ?? 0, (height - column.h) / 2),
    ),
    width,
    height,
    miss: Math.abs(Math.log(ratio / ASPECT)),
  };
}
