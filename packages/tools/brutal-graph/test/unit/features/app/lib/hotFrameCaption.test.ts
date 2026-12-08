import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { OpenSideBox } from '#src/features/app/AppTypes.ts';
import { hotFrameCaption } from '#src/features/app/lib/hotFrameCaption.ts';

function openOf(label: string, files: number): OpenSideBox {
  const children = Array.from({ length: files }, (_, file) => ({
    kind: 'file' as const,
    file,
    typeOnly: false,
  }));
  return { kind: 'open', key: label, label, children };
}

describe('hotFrameCaption', () => {
  it('writes the label and the number of files', () => {
    assert.equal(hotFrameCaption(openOf('lib', 7), 220), 'lib · 7');
  });

  it('keeps the end of a long folder and the count within the header', () => {
    const caption = hotFrameCaption(openOf('src/very/long/folder/name', 7), 220);
    assert.ok(caption.endsWith(' · 7'));
    assert.ok(caption.startsWith('…'));
    assert.ok(Array.from(caption).length <= 22);
  });
});
