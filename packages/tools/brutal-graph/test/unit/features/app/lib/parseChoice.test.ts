import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseChoice } from '#src/features/app/lib/parseChoice.ts';
import { recordOf } from '#test/support/lib/fragments.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';

describe('parseChoice', () => {
  it('centres on the top row when no file is given', () => {
    const choice = parseChoice(recordOf('#hot'), hotGraph());
    assert.deepEqual(choice, {
      showTests: false,
      measure: 'in',
      file: null,
      centre: 1,
      ignored: [],
    });
  });

  it('centres on the chosen file and gathers what it ignores', () => {
    const choice = parseChoice(recordOf('#hot?f=lib/b.ts&measure=x&tests=2'), hotGraph());
    assert.equal(choice.centre, 2);
    assert.deepEqual(choice.ignored, ['measure=x', 'tests=2']);
  });

  it('ranks with the measure and the tests of the link', () => {
    const choice = parseChoice(recordOf('#hot?measure=out&tests=1'), hotGraph());
    assert.equal(choice.showTests, true);
    assert.equal(choice.centre, 0);
  });

  it('has no centre without any ranked file', () => {
    const choice = parseChoice(recordOf('#hot'), { ...hotGraph(), edges: [] });
    assert.equal(choice.centre, null);
  });
});
