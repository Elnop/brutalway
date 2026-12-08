import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RING_MAX_SCALE } from '#src/features/app/configs/AppConfig.ts';
import { ringFrame } from '#src/features/app/lib/ringFrame.ts';
import { ringDrawingOf } from '#test/support/lib/ringDrawingOf.ts';
import { twoFile } from '#test/support/lib/focusGraph.ts';

describe('ringFrame', () => {
  it('hides the folders when every member shares one', () => {
    const graph = twoFile();
    assert.equal(ringFrame(graph, ringDrawingOf(graph)).showFolders, false);
  });

  it('writes the view box and caps the scale at the natural size', () => {
    const graph = twoFile();
    const frame = ringFrame(graph, ringDrawingOf(graph));
    const [, , width, height] = frame.viewBox.split(' ').map(Number);
    assert.equal(frame.style.minWidth, width);
    assert.equal(frame.style.maxHeight, (height ?? 0) * RING_MAX_SCALE);
  });
});
