import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DocumentInput, LegendEntry } from '#src/features/app/AppTypes.ts';
import { documentSvg } from '#src/features/app/lib/documentSvg.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';

const ENTRIES: LegendEntry[] = [
  { label: 'premier', swatch: 'bg-swatch-a' },
  { label: 'second', swatch: 'bg-swatch-b' },
];

function inputOf(entries: LegendEntry[]): DocumentInput {
  const { paints, frame } = exportScene();
  const legend = { entries, paint: { ...paints.legend, swatches: [], labelWidths: [] } };
  const slots = entries.map((_entry, index) => ({ x: 10, y: 10 + 24 * index }));
  const sized = {
    ...frame,
    width: 400,
    window: { x: -24, y: -24, w: 400, h: 300 },
    body: { x: 0, y: 44, w: 400, h: 300 },
    legendTop: 344,
    legend: { slots, height: 44 },
  };
  return { title: 't', theme: paints.theme, legend, frame: sized, scene: () => '<rect id="s"/>' };
}

function balanced(markup: string): boolean {
  const stack: string[] = [];
  for (const [whole, closing, name] of markup.matchAll(/<(\/?)([A-Za-z]+)[^>]*?(?<!\/)>/gu)) {
    if (closing === '/') {
      if (stack.pop() !== name) {
        return false;
      }
    } else if (!whole.endsWith('/>')) {
      stack.push(name ?? '');
    }
  }
  return stack.length === 0;
}

describe('documentSvg', () => {
  it('draws the title, the clipped scene and the legend in order', () => {
    const svg = documentSvg(inputOf(ENTRIES));
    const order = [
      '<title>t</title>',
      '<rect',
      '<clipPath id="bg-body-clip">',
      '<g transform="translate(',
      '<rect id="s"/>',
      '>second</text>',
    ].map((marker) => svg.indexOf(marker));
    assert.ok(order.every((index) => index >= 0));
    assert.deepEqual(
      order,
      order.toSorted((a, b) => a - b),
    );
  });

  it('is a well-formed document sized from the frame', () => {
    const svg = documentSvg(inputOf(ENTRIES));
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="400"/u);
    assert.ok(balanced(svg));
  });

  it('writes one legend label per entry', () => {
    assert.equal(documentSvg(inputOf(ENTRIES)).match(/<text /gu)?.length, 3);
    assert.equal(documentSvg(inputOf([])).match(/<text /gu)?.length, 1);
  });
});
