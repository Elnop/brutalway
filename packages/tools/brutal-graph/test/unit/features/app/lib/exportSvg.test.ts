import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportSvg } from '#src/features/app/lib/exportSvg.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';

function svgOfScene(): string {
  const { model, paints, legend, frame } = exportScene();
  return exportSvg({ title: 'synthetic / src', model, paints, frame, legend });
}

describe('exportSvg', () => {
  it('is a standalone svg document sized from the frame', () => {
    const svg = svgOfScene();
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="438" height="\d+"/u);
    assert.match(svg, /viewBox="0 0 438 \d+"/u);
    assert.ok(svg.endsWith('</svg>'));
  });

  it('carries the title, the nodes, the edges and the legend', () => {
    const svg = svgOfScene();
    assert.match(svg, /<title>synthetic \/ src<\/title>/u);
    assert.match(svg, />src\/<\/text>/u);
    assert.match(svg, />a &amp; &lt;b&gt;\.ts<\/text>/u);
    assert.match(svg, /<line [^>]*x1="30"[^>]*stroke="#c2410c"/u);
    assert.match(svg, />4<\/text>/u);
    assert.match(svg, />extérieur<\/text>/u);
  });

  it('inlines colors and keeps the dim opacity of a node', () => {
    const svg = svgOfScene();
    assert.match(svg, /fill="#cfe0f7"/u);
    assert.match(svg, /opacity="0\.22"/u);
    assert.match(svg, /fill="#fbfaf7"/u);
  });

  it('draws an arrow marker in the edge color', () => {
    const svg = svgOfScene();
    assert.match(svg, /<marker id="bg-arrow-0"/u);
    assert.match(svg, /marker-end="url\(#bg-arrow-0\)"/u);
  });

  it('refers to nothing outside the document', () => {
    const svg = svgOfScene();
    assert.doesNotMatch(svg, /\b(?:href|src)=/u);
    assert.doesNotMatch(svg, /@import|<image|<style|<foreignObject|class=/u);
    assert.deepEqual(
      svg.match(/url\([^)]*\)/gu)?.filter((use) => !use.startsWith('url(#')),
      [],
    );
  });

  it('falls back to generic font families', () => {
    assert.match(svgOfScene(), /font-family="[^"]*(?:monospace|sans-serif)"/u);
  });
});
