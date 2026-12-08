import {
  RING_BOUNDS_MARGIN,
  RING_CHAR_WIDTH,
  RING_LABEL_HALF_HEIGHT,
  RING_NODE_RADIUS,
} from '#src/features/app/configs/AppConfig.ts';
import type { Rect, RingDrawing, RingNode } from '#src/features/app/AppTypes.ts';
import { pathParts } from '#src/features/app/lib/pathParts.ts';
import { ringText } from '#src/features/app/lib/ringText.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Box = { left: number; right: number; top: number; bottom: number };

function spanOf(anchor: 'start' | 'middle' | 'end', x: number, length: number): [number, number] {
  const width = length * RING_CHAR_WIDTH;
  if (anchor === 'start') {
    return [x, x + width];
  }
  return anchor === 'end' ? [x - width, x] : [x - width / 2, x + width / 2];
}

function dotBox(node: RingNode): Box {
  return {
    left: node.x - RING_NODE_RADIUS,
    right: node.x + RING_NODE_RADIUS,
    top: node.y - RING_NODE_RADIUS,
    bottom: node.y + RING_NODE_RADIUS,
  };
}

function nodeBoxes(graph: Graph, node: RingNode, size: number, showFolder: boolean): Box[] {
  const label = pathParts(graph.files[node.file]?.path ?? '');
  const text = ringText(node, size);
  const lines = [{ y: text.nameY, length: label.name.length }];
  if (showFolder && node.named && label.folder !== null) {
    lines.push({ y: text.folderY, length: label.folder.length });
  }
  return [
    dotBox(node),
    ...lines.map((line) => {
      const [left, right] = spanOf(text.anchor, text.x, line.length);
      return {
        left,
        right,
        top: line.y - RING_LABEL_HALF_HEIGHT,
        bottom: line.y + RING_LABEL_HALF_HEIGHT,
      };
    }),
  ];
}

function pointBoxes(drawing: RingDrawing): Box[] {
  return drawing.lines.flatMap((line) =>
    [...line.points, ...line.arrow].map(([x, y]) => ({ left: x, right: x, top: y, bottom: y })),
  );
}

export function ringBounds(graph: Graph, drawing: RingDrawing, showFolders: boolean): Rect {
  const boxes = [
    ...pointBoxes(drawing),
    ...drawing.nodes.flatMap((node) => nodeBoxes(graph, node, drawing.width, showFolders)),
  ];
  const left = Math.min(...boxes.map((box) => box.left)) - RING_BOUNDS_MARGIN;
  const top = Math.min(...boxes.map((box) => box.top)) - RING_BOUNDS_MARGIN;
  const right = Math.max(...boxes.map((box) => box.right)) + RING_BOUNDS_MARGIN;
  const bottom = Math.max(...boxes.map((box) => box.bottom)) + RING_BOUNDS_MARGIN;
  return { x: left, y: top, w: right - left, h: bottom - top };
}
