import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotState } from '#src/features/app/AppTypes.ts';
import { fragmentOf, recordOf } from '#test/support/lib/fragments.ts';
import { hotCodecOf } from '#test/support/lib/hotCodecOf.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hubGraph, hubGraphOf } from '#test/support/lib/hubGraph.ts';

const CODEC = hotCodecOf();
const GRAPH = hubGraphOf(['app/x.ts', 'a b,c/y.ts', 'lib/z.ts', 'lib/w.ts']);
const DEFAULT_STATE: HotState = {
  file: null,
  measure: 'in',
  by: [],
  imp: [],
  selected: null,
  showTests: false,
};

function parsed(fragment: string): ReturnType<typeof CODEC.parse> {
  return CODEC.parse(recordOf(fragment), GRAPH);
}

describe('hotCodec', () => {
  it('round trips every key through the fragment', () => {
    const state: HotState = {
      file: 3,
      measure: 'out',
      by: ['app', 'a b,c'],
      imp: ['lib'],
      selected: 0,
      showTests: true,
    };
    const fragment = fragmentOf('hot', CODEC.serialize(state, GRAPH));
    assert.deepEqual(parsed(fragment), { state, ignored: [] });
  });

  it('serializes the default state to nothing and omits the top row', () => {
    assert.deepEqual(CODEC.serialize(DEFAULT_STATE, GRAPH), {});
    assert.deepEqual(CODEC.serialize({ ...DEFAULT_STATE, file: 0 }, GRAPH), {});
  });

  it('writes the measure and the file with their paths', () => {
    const state = { ...DEFAULT_STATE, file: 3, measure: 'out' } as const;
    assert.deepEqual(CODEC.serialize(state, GRAPH), { f: ['lib/z.ts'], measure: ['out'] });
  });

  it('ignores a file that is not ranked for the measure and keeps it for another', () => {
    assert.deepEqual(parsed('#hot?f=app/x.ts').ignored, ['f=app/x.ts']);
    assert.equal(parsed('#hot?f=app/x.ts').state.file, null);
    const kept = parsed('#hot?f=app/x.ts&measure=out');
    assert.deepEqual(kept.ignored, []);
    assert.equal(kept.state.file, 1);
  });

  it('ignores a bad measure and an unknown file', () => {
    assert.deepEqual(parsed('#hot?measure=most').ignored, ['measure=most']);
    assert.equal(parsed('#hot?measure=most').state.measure, 'in');
    assert.deepEqual(parsed('#hot?f=nowhere.ts').ignored, ['f=nowhere.ts']);
  });

  it('ignores a group that is neither a folder nor an open rest', () => {
    assert.deepEqual(parsed('#hot?by=missing').ignored, ['by=missing']);
    assert.deepEqual(parsed('#hot?imp=missing/…').ignored, ['imp=missing/…']);
    assert.deepEqual(parsed('#hot?by=lib/+').ignored, ['by=lib/+']);
  });

  it('keeps folders, the rest group, a folder rest and nested rests', () => {
    const kept = parsed('#hot?by=lib&by=…&by=lib/…&imp=…/…&imp=lib/…/…');
    assert.deepEqual(kept.ignored, []);
    assert.deepEqual(kept.state.by, ['lib', '…', 'lib/…']);
    assert.deepEqual(kept.state.imp, ['…/…', 'lib/…/…']);
  });

  it('ignores a selection that is neither the centre nor one of its neighbours', () => {
    const lone = CODEC.parse(recordOf('#hot?f=lib/b.ts&sel=lib/c.test.ts'), hotGraph());
    assert.deepEqual(lone.ignored, ['sel=lib/c.test.ts']);
    assert.equal(lone.state.selected, null);
    assert.equal(parsed('#hot?f=lib/z.ts&measure=out&sel=lib/w.ts').state.selected, null);
  });

  it('keeps the centre and a neighbour as the selection', () => {
    const centre = parsed('#hot?sel=hub/hub.ts');
    assert.equal(centre.state.selected, 0);
    assert.equal(parsed('#hot?sel=lib/w.ts').state.selected, 4);
  });

  it('ignores every other key and a repeated single key', () => {
    assert.deepEqual(parsed('#hot?cwd=x').ignored, ['cwd=x']);
    assert.deepEqual(parsed('#hot?measure=out&measure=in').ignored, ['measure=in']);
  });

  it('parses tests=1 as shown tests and ignores another value', () => {
    assert.equal(parsed('#hot?tests=1').state.showTests, true);
    assert.deepEqual(parsed('#hot?tests=yes').ignored, ['tests=yes']);
  });

  it('ranks the file with the tests the link asks for', () => {
    const graph = hotGraph();
    const hidden = CODEC.parse(recordOf('#hot?f=lib/c.test.ts&measure=out'), graph);
    assert.deepEqual(hidden.ignored, ['f=lib/c.test.ts']);
    const shown = CODEC.parse(recordOf('#hot?f=lib/c.test.ts&measure=out&tests=1'), graph);
    assert.deepEqual(shown.ignored, []);
  });

  it('knows the folders of the graph it parses', () => {
    const graph = hubGraph([2, 2]);
    assert.deepEqual(CODEC.parse(recordOf('#hot?by=app/f0'), graph).state.by, ['app/f0']);
  });
});
