import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canCopyPng } from '#src/features/app/lib/canCopyPng.ts';

function noop(): null {
  return null;
}

const WRITE = { write: noop };
const ITEM = noop;

describe('canCopyPng', () => {
  it('needs the async clipboard and ClipboardItem', () => {
    assert.equal(canCopyPng({ clipboard: WRITE, clipboardItem: ITEM }), true);
    assert.equal(canCopyPng({ clipboard: {}, clipboardItem: ITEM }), false);
    assert.equal(canCopyPng({ clipboard: WRITE, clipboardItem: undefined }), false);
    assert.equal(canCopyPng({ clipboard: undefined, clipboardItem: ITEM }), false);
  });

  it('honours supports() when the browser offers it', () => {
    const refusing = Object.assign(() => null, { supports: () => false });
    const accepting = Object.assign(() => null, {
      supports: (type: string) => type === 'image/png',
    });
    assert.equal(canCopyPng({ clipboard: WRITE, clipboardItem: refusing }), false);
    assert.equal(canCopyPng({ clipboard: WRITE, clipboardItem: accepting }), true);
  });
});
