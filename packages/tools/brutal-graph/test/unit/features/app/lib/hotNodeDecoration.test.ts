import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotNodeDecoration } from '#src/features/app/lib/hotNodeDecoration.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';

describe('hotNodeDecoration', () => {
  it('colors a node by its value on the log scale of the maximum', () => {
    const context = hotContextOf();
    assert.deepEqual(hotNodeDecoration(context, 'f:1'), { className: 'bg-hot', intensity: 1 });
    const lower = hotNodeDecoration(context, 'f:2')?.intensity ?? 0;
    assert.ok(lower > 0 && lower < 1);
    assert.equal(hotNodeDecoration(context, 'f:0'), null);
    assert.equal(hotNodeDecoration(context, 'd:unknown'), null);
  });

  it('colors a collapsed folder by its aggregated value', () => {
    const context = hotContextOf({ collapsed: new Set(['app', 'lib', 'ui']) });
    assert.equal(hotNodeDecoration(context, 'd:lib')?.intensity, 1);
    assert.equal(hotNodeDecoration(context, 'd:app'), null);
  });

  it('colors an external by the number of files using it', () => {
    const context = hotContextOf({ ext: ['package'] });
    const external = hotNodeDecoration(context, 'x:package:react')?.intensity ?? 0;
    assert.ok(external > 0 && external < 1);
  });
});
