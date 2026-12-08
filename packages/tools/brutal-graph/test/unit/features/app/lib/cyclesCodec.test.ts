import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesCodecOf } from '#test/support/lib/cyclesCodecOf.ts';
import { fragmentOf, recordOf } from '#test/support/lib/fragments.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const CODEC = cyclesCodecOf();
const DEFAULT_STATE: CyclesState = { anchor: null, selected: null, showTests: false };

function parsed(fragment: string): ReturnType<typeof CODEC.parse> {
  return CODEC.parse(recordOf(fragment), GRAPH);
}

describe('cyclesCodec', () => {
  it('round trips a chosen cycle, a member and shown tests', () => {
    const state: CyclesState = { anchor: 3, selected: 4, showTests: true };
    const fragment = fragmentOf('cycles', CODEC.serialize(state, GRAPH));
    assert.equal(fragment, '#cycles?c=ui/x.ts&sel=ui/y.ts&tests=1');
    assert.deepEqual(parsed(fragment), {
      state: { anchor: 3, selected: 4, showTests: true },
      ignored: [],
    });
  });

  it('round trips paths with a space and a comma', () => {
    const state: CyclesState = { anchor: 0, selected: 0, showTests: false };
    const fragment = fragmentOf('cycles', CODEC.serialize(state, GRAPH));
    assert.equal(fragment, '#cycles?sel=src/a%20b,c.ts');
    assert.equal(parsed(fragment).state.selected, 0);
  });

  it('serializes the default state to nothing and omits the first cycle', () => {
    assert.deepEqual(CODEC.serialize(DEFAULT_STATE, GRAPH), {});
    assert.deepEqual(CODEC.serialize({ ...DEFAULT_STATE, anchor: 1 }, GRAPH), {});
  });

  it('writes the first member of the chosen cycle', () => {
    assert.deepEqual(CODEC.serialize({ ...DEFAULT_STATE, anchor: 4 }, GRAPH), { c: ['ui/x.ts'] });
  });

  it('ignores a cycle path of a file outside every cycle', () => {
    assert.deepEqual(parsed('#cycles?c=solo/z.ts'), {
      state: DEFAULT_STATE,
      ignored: ['c=solo/z.ts'],
    });
  });

  it('ignores an unknown path', () => {
    assert.deepEqual(parsed('#cycles?c=nowhere.ts').ignored, ['c=nowhere.ts']);
  });

  it('ignores the test-only cycle until tests are shown', () => {
    assert.deepEqual(parsed('#cycles?c=pkg/s.ts').ignored, ['c=pkg/s.ts']);
    const shown = parsed('#cycles?c=pkg/s.ts&tests=1');
    assert.deepEqual(shown.ignored, []);
    assert.equal(shown.state.anchor, 6);
  });

  it('ignores a selection outside the chosen cycle', () => {
    assert.deepEqual(parsed('#cycles?c=ui/x.ts&sel=src/b.ts').ignored, ['sel=src/b.ts']);
    assert.equal(parsed('#cycles?c=ui/x.ts&sel=src/b.ts').state.selected, null);
  });

  it('ignores every other key and a repeated cycle key', () => {
    assert.deepEqual(parsed('#cycles?layer=cycles').ignored, ['layer=cycles']);
    assert.deepEqual(parsed('#cycles?c=ui/x.ts&c=src/b.ts').ignored, ['c=src/b.ts']);
  });

  it('parses tests=1 as shown tests and ignores another value', () => {
    assert.equal(parsed('#cycles?tests=1').state.showTests, true);
    assert.deepEqual(parsed('#cycles?tests=yes').ignored, ['tests=yes']);
  });
});
