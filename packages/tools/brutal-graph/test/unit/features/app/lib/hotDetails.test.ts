import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotDetails } from '#src/features/app/lib/hotDetails.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('hotDetails', () => {
  it('lists the top files, each one a file to reveal', () => {
    const [section] = hotDetails(hotContextOf());
    assert.equal(section?.label, 'Top fichiers');
    assert.deepEqual(section?.items[0], { label: 'lib/a.ts · 4', key: null, file: 1 });
  });

  it('lists an external as a selectable item', () => {
    const [section] = hotDetails(hotContextOf({ ext: ['package'], hideTests: true }));
    const external = section?.items.find((item) => item.label.startsWith('◆'));
    assert.deepEqual(external, { label: '◆ react · 2', key: 'x:package:react', file: null });
  });

  it('has no section without imports', () => {
    assert.deepEqual(hotDetails(layerContextOf(syntheticGraph(['a.ts'], []))), []);
  });
});
