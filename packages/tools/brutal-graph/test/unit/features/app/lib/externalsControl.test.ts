import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { externalsControl } from '#src/features/app/lib/externalsControl.ts';

describe('externalsControl', () => {
  it('is off with no kind and turns every kind on', () => {
    const control = externalsControl([]);
    assert.equal(control.checked, false);
    assert.deepEqual(control.action, { type: 'externals', kinds: ['package', 'builtin', 'http'] });
    assert.deepEqual(
      control.filters.map((filter) => [filter.label, filter.checked]),
      [
        ['Paquets', false],
        ['Modules Node', false],
        ['Origines HTTP', false],
      ],
    );
  });

  it('turns off from any kind selection', () => {
    const control = externalsControl(['package', 'http']);
    assert.equal(control.checked, true);
    assert.deepEqual(control.action, { type: 'externals', kinds: [] });
  });

  it('toggles one kind at a time', () => {
    const control = externalsControl(['package', 'http']);
    const [packages, builtins] = control.filters;
    assert.deepEqual(packages?.action, { type: 'externals', kinds: ['http'] });
    assert.deepEqual(builtins?.action, {
      type: 'externals',
      kinds: ['package', 'http', 'builtin'],
    });
  });
});
