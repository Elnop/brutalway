import {
  HOT_BOX_MAX_WIDTH,
  HOT_BOX_WIDTH,
  HOT_CHAR_WIDTH,
  HOT_CHEVRON_SPACE,
  HOT_FRAME_PAD,
  HOT_TEXT_PAD,
} from '#src/features/app/configs/AppConfig.ts';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { boxCount } from '#src/features/app/lib/hotSize.ts';
import { pathParts } from '#src/features/app/lib/pathParts.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const FRAME_CHARS = Math.ceil((2 * HOT_FRAME_PAD) / HOT_CHAR_WIDTH);
const CHEVRON_CHARS = Math.ceil(HOT_CHEVRON_SPACE / HOT_CHAR_WIDTH);

function charsOf(graph: Graph, box: SideBox): number {
  if (box.kind === 'file') {
    const label = pathParts(graph.files[box.file]?.path ?? '');
    return Math.max(label.name.length, label.folder?.length ?? 0);
  }
  const caption = `${box.label} · ${boxCount(box)}`.length;
  if (box.kind === 'group') {
    return caption;
  }
  const inside = Math.max(0, ...box.children.map((child) => charsOf(graph, child)));
  return Math.max(caption + CHEVRON_CHARS, inside + FRAME_CHARS);
}

export function sideWidth(graph: Graph, boxes: SideBox[]): number {
  const chars = Math.max(0, ...boxes.map((box) => charsOf(graph, box)));
  const wanted = chars * HOT_CHAR_WIDTH + 2 * HOT_TEXT_PAD;
  return Math.min(HOT_BOX_MAX_WIDTH, Math.max(HOT_BOX_WIDTH, wanted));
}
