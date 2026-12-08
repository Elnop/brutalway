import {
  RING_FOLDER_GAP,
  RING_TEXT_GAP,
  RING_VERTICAL_GAP,
} from '#src/features/app/configs/AppConfig.ts';
import type { RingNode, RingText } from '#src/features/app/AppTypes.ts';

function centredText(node: RingNode, size: number): RingText {
  const nameY =
    node.y < size / 2 ? node.y - RING_VERTICAL_GAP - RING_FOLDER_GAP : node.y + RING_VERTICAL_GAP;
  return { anchor: 'middle', x: node.x, nameY, folderY: nameY + RING_FOLDER_GAP };
}

export function ringText(node: RingNode, size: number): RingText {
  const offset = node.x - size / 2;
  if (Math.abs(offset) < 1) {
    return centredText(node, size);
  }
  const outward = offset > 0 ? 1 : -1;
  return {
    anchor: outward > 0 ? 'start' : 'end',
    x: node.x + outward * RING_TEXT_GAP,
    nameY: node.y - RING_FOLDER_GAP / 2,
    folderY: node.y + RING_FOLDER_GAP / 2,
  };
}
