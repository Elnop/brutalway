import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotControls } from '#src/features/app/lib/hotControls.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';

describe('hotControls', () => {
  it('offers the three measures as radios, with fan-in checked by default', () => {
    const controls = hotControls(hotContextOf());
    assert.deepEqual(
      controls.map((control) => [control.label, control.checked, control.type]),
      [
        ['Importé par', true, 'radio'],
        ['Importe', false, 'radio'],
        ['Les deux', false, 'radio'],
      ],
    );
    assert.deepEqual(controls[1]?.action, {
      type: 'layerState',
      key: 'hot.measure',
      values: ['out'],
    });
    assert.deepEqual(controls[0]?.action, { type: 'layerState', key: 'hot.measure', values: [] });
  });

  it('checks the measure of the link', () => {
    const controls = hotControls(hotContextOf({ layerState: { 'hot.measure': ['both'] } }));
    assert.deepEqual(
      controls.map((control) => control.checked),
      [false, false, true],
    );
  });

  it('puts the measures in the Mesure group', () => {
    const groups = hotControls(hotContextOf()).map((control) => control.group);
    assert.deepEqual(groups, ['Mesure', 'Mesure', 'Mesure']);
  });
});
