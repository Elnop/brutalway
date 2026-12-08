import { RING_MAX_SCALE } from '#src/features/app/configs/AppConfig.ts';
import type { RingDrawing, RingFrame } from '#src/features/app/AppTypes.ts';
import { ringBounds } from '#src/features/app/lib/ringBounds.ts';
import { spansFolders } from '#src/features/app/lib/spansFolders.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function ringFrame(graph: Graph, drawing: RingDrawing): RingFrame {
  const files = drawing.nodes.map((node) => node.file);
  const showFolders = spansFolders(graph, files);
  const box = ringBounds(graph, drawing, showFolders);
  return {
    showFolders,
    viewBox: `${box.x} ${box.y} ${box.w} ${box.h}`,
    style: {
      minWidth: box.w,
      minHeight: box.h,
      maxWidth: box.w * RING_MAX_SCALE,
      maxHeight: box.h * RING_MAX_SCALE,
    },
  };
}
