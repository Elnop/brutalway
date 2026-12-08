import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ringText } from '#src/features/app/lib/ringText.ts';

const SIZE = 400;

describe('ringText', () => {
  it('writes to the right of a node on the right half', () => {
    const text = ringText({ file: 0, x: 300, y: 200, named: true }, SIZE);
    assert.equal(text.anchor, 'start');
    assert.ok(text.x > 300);
  });

  it('writes to the left of a node on the left half', () => {
    const text = ringText({ file: 0, x: 100, y: 200, named: true }, SIZE);
    assert.equal(text.anchor, 'end');
    assert.ok(text.x < 100);
  });

  it('centres the text above the top node and below the bottom node', () => {
    const top = ringText({ file: 0, x: 200, y: 60, named: true }, SIZE);
    const bottom = ringText({ file: 0, x: 200, y: 340, named: true }, SIZE);
    assert.equal(top.anchor, 'middle');
    assert.ok(top.folderY < 60);
    assert.ok(bottom.nameY > 340);
  });

  it('puts the folder line under the name line', () => {
    const text = ringText({ file: 0, x: 300, y: 200, named: true }, SIZE);
    assert.ok(text.folderY > text.nameY);
  });
});
