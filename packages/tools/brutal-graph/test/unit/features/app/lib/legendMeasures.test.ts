import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EXPORT_LEGEND_CHAR } from '#src/features/app/configs/AppConfig.ts';
import { legendMeasures } from '#src/features/app/lib/legendMeasures.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';

const ENTRIES = [
  { label: 'mesuré', swatch: 'bg-swatch-a' },
  { label: 'estimé', swatch: 'bg-swatch-b' },
];

describe('legendMeasures', () => {
  it('uses the measured label width and swatch width', () => {
    const { paints } = exportScene();
    const paint = {
      ...paints.legend,
      labelWidths: [55],
      swatches: [paints.legend.swatches[0] ?? null],
    };
    assert.deepEqual(legendMeasures(ENTRIES, paint)[0], { labelWidth: 55, swatchWidth: 12 });
  });

  it('falls back to the label length and no swatch', () => {
    const { paints } = exportScene();
    const paint = { ...paints.legend, labelWidths: [55], swatches: [] };
    assert.deepEqual(legendMeasures(ENTRIES, paint)[1], {
      labelWidth: 'estimé'.length * EXPORT_LEGEND_CHAR,
      swatchWidth: 0,
    });
  });
});
