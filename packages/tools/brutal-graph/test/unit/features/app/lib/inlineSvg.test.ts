import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { inlineSvg } from '#src/features/app/lib/inlineSvg.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';

function drawing(text: string, rectStyles: Record<string, string>) {
  const rect = fake({
    tag: 'rect',
    classes: ['n'],
    attributes: { x: '1', y: '2', width: '3', height: '4', class: 'n', style: 'fill:red' },
    styles: rectStyles,
  });
  const label = fake({ tag: 'text', attributes: { x: '5', y: '6' }, text });
  return fake({ tag: 'svg', children: [fake({ tag: 'g', children: [rect, label] })] });
}

describe('inlineSvg', () => {
  it('copies geometry and inlines the computed colour', () => {
    const svg = inlineSvg(fakeDom, drawing('a', { fill: 'rgb(10, 20, 30)' }));
    const colour = fakeDom.color('rgb(10, 20, 30)');
    assert.ok(svg.includes(`<rect x="1" y="2" width="3" height="4" fill="${colour}"`));
    assert.doesNotMatch(svg, /class=|style=/u);
  });

  it('escapes the text content', () => {
    const svg = inlineSvg(fakeDom, drawing('a&b <c> "d"', {}));
    assert.match(svg, />a&amp;b &lt;c&gt; &quot;d&quot;<\/text>/u);
  });

  it('keeps a dash array as plain numbers and drops none', () => {
    const dashed = inlineSvg(fakeDom, drawing('a', { 'stroke-dasharray': '4px, 3px' }));
    assert.match(dashed, /stroke-dasharray="4 3"/u);
    const plain = inlineSvg(fakeDom, drawing('a', { 'stroke-dasharray': 'none' }));
    assert.doesNotMatch(plain, /stroke-dasharray/u);
  });

  it('keeps an absent paint as none', () => {
    const svg = inlineSvg(fakeDom, drawing('a', { stroke: 'none' }));
    assert.match(svg, /stroke="none"/u);
  });

  it('does not wrap the drawing in an svg element', () => {
    assert.doesNotMatch(inlineSvg(fakeDom, drawing('a', {})), /<svg/u);
  });
});
