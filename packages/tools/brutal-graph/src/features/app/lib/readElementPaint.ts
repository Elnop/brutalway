import type {
  ElementFrame,
  ElementPaint,
  PaintDom,
  TextPaint,
} from '#src/features/app/AppTypes.ts';
import { elementFrame } from '#src/features/app/lib/elementFrame.ts';
import { fitText } from '#src/features/app/lib/fitText.ts';
import { readBoxPaint } from '#src/features/app/lib/readBoxPaint.ts';
import { readIcon, readPart } from '#src/features/app/lib/readElementParts.ts';
import { readTextStyle } from '#src/features/app/lib/readTextStyle.ts';

function isLeaf<E>(dom: PaintDom<E>, element: E): boolean {
  return dom.all(element, '*').length === 0 && dom.text(element) !== '';
}

function readText<E>(frame: ElementFrame<E>, leaf: E): TextPaint {
  const { dom, scale } = frame;
  const box = dom.textBox(leaf);
  const style = readTextStyle(dom, leaf);
  return {
    ...style,
    opacity: leaf === frame.element ? 1 : style.opacity,
    text: fitText(dom.text(leaf), dom.clipWidth(leaf), box.w / scale),
    dx: (box.x - frame.left) / scale,
    dy: (box.y + box.h / 2 - frame.top) / scale,
  };
}

export function readElementPaint<E>(dom: PaintDom<E>, element: E): ElementPaint {
  const frame = elementFrame(dom, element);
  const leaves = [element, ...dom.all(element, 'span')].filter((item) => isLeaf(dom, item));
  return {
    box: readBoxPaint(dom, element),
    w: dom.layoutWidth(element),
    h: dom.box(element).h / frame.scale,
    parts: dom.all(element, '.bg-node-badge').map((badge) => readPart(frame, badge)),
    texts: leaves.map((leaf) => readText(frame, leaf)),
    icon: readIcon(frame),
  };
}
