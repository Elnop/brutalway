import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotFigure } from '#src/features/app/lib/hotFigure.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('hotFigure', () => {
  it('names the most imported file with its count, tests left out', () => {
    assert.equal(hotFigure(hotGraph()), 'a.ts · 3');
  });

  it('says Aucun import when no file is imported', () => {
    assert.equal(hotFigure(syntheticGraph(['a.ts'], [])), 'Aucun import');
  });
});
