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

  it('links the simple view to the hotspots view', () => {
    const [section] = hotDetails(hotContextOf({ hideTests: true }));
    assert.deepEqual(section?.link, { label: 'Ouvrir la vue Points chauds', href: '#hot' });
  });

  it('carries a non-default measure and the shown tests into the link', () => {
    const out = hotDetails(hotContextOf({ layerState: { 'hot.measure': ['out'] } }))[0];
    assert.equal(out?.link?.href, '#hot?measure=out&tests=1');
    const both = hotDetails(hotContextOf({ layerState: { 'hot.measure': ['both'] } }))[0];
    assert.equal(both?.link?.href, '#hot?measure=both&tests=1');
  });

  it('has no link in the changes view', () => {
    const [section] = hotDetails(hotContextOf({}, 'changes'));
    assert.equal(section?.link, undefined);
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
