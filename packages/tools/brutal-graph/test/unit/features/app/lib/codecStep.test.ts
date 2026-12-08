import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CodecMemory, CyclesState, HotState } from '#src/features/app/AppTypes.ts';
import { codecStep } from '#src/features/app/lib/codecStep.ts';
import { cyclesCodecOf } from '#test/support/lib/cyclesCodecOf.ts';
import { hotCodecOf } from '#test/support/lib/hotCodecOf.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const CODEC = cyclesCodecOf();
const FIRST: CyclesState = { anchor: null, selected: null, showTests: false };
const SECOND: CyclesState = { anchor: 3, selected: null, showTests: false };
const FRESH: CodecMemory = { revision: null, fragment: null };

function linkOf(fragment: string, revision = 0): LinkBinding {
  return {
    view: 'cycles',
    fragment,
    revision,
    onWrite: () => undefined,
    onIgnored: () => undefined,
  };
}

function stepOf(memory: CodecMemory, fragment: string, state: CyclesState, revision = 0) {
  return codecStep(memory, { codec: CODEC, graph: GRAPH, link: linkOf(fragment, revision), state });
}

function settled(fragment: string, state: CyclesState): CodecMemory {
  return stepOf(FRESH, fragment, state).memory;
}

describe('codecStep', () => {
  it('reports ignored values on the first call and writes nothing', () => {
    const step = stepOf(FRESH, '#cycles?c=solo/z.ts', FIRST);
    assert.equal(step.write, null);
    assert.equal(step.apply, null);
    assert.deepEqual(step.ignored, { items: ['c=solo/z.ts'], cleaned: '#cycles' });
    assert.equal(step.memory.revision, 0);
  });

  it('is silent on the first call when nothing is ignored', () => {
    assert.equal(stepOf(FRESH, '#cycles?c=ui/x.ts', SECOND).ignored, null);
  });

  it('applies a navigated fragment without writing', () => {
    const memory = settled('#cycles', FIRST);
    const step = stepOf(memory, '#cycles?c=ui/x.ts', FIRST, 1);
    assert.deepEqual(step.apply, SECOND);
    assert.equal(step.write, null);
    assert.equal(step.ignored, null);
    assert.equal(step.memory.revision, 1);
  });

  it('reports the bad values of a navigated fragment with the cleaned one', () => {
    const memory = settled('#cycles', FIRST);
    const step = stepOf(memory, '#cycles?c=ui/x.ts&sel=src/b.ts', FIRST, 1);
    assert.deepEqual(step.apply, SECOND);
    assert.deepEqual(step.ignored, { items: ['sel=src/b.ts'], cleaned: '#cycles?c=ui/x.ts' });
    assert.equal(step.write, null);
  });

  it('pushes when the chosen cycle changes', () => {
    const memory = settled('#cycles', FIRST);
    const step = stepOf(memory, '#cycles', SECOND);
    assert.deepEqual(step.write, { mode: 'push', fragment: '#cycles?c=ui/x.ts' });
    assert.equal(step.apply, null);
  });

  it('replaces when only the selection changes', () => {
    const memory = settled('#cycles?c=ui/x.ts', SECOND);
    const step = stepOf(memory, '#cycles?c=ui/x.ts', { ...SECOND, selected: 4 });
    assert.deepEqual(step.write, { mode: 'replace', fragment: '#cycles?c=ui/x.ts&sel=ui/y.ts' });
  });

  it('replaces when only the tests change', () => {
    const memory = settled('#cycles', FIRST);
    const step = stepOf(memory, '#cycles', { ...FIRST, showTests: true });
    assert.equal(step.write?.mode, 'replace');
  });

  it('writes nothing for an unchanged state', () => {
    const memory = settled('#cycles?c=ui/x.ts', SECOND);
    const step = stepOf(memory, '#cycles?c=ui/x.ts', SECOND);
    assert.equal(step.write, null);
    assert.equal(step.apply, null);
    assert.deepEqual(step.memory, memory);
  });
});

describe('codecStep history for a dropped or kept cycle', () => {
  const WITH_TESTS: CyclesState = { anchor: 6, selected: null, showTests: true };

  it('pushes when hiding the tests drops the chosen cycle', () => {
    const memory = settled('#cycles?c=pkg/s.ts&tests=1', WITH_TESTS);
    const step = stepOf(memory, '#cycles?c=pkg/s.ts&tests=1', { ...WITH_TESTS, showTests: false });
    assert.deepEqual(step.write, { mode: 'push', fragment: '#cycles' });
  });

  it('replaces when hiding the tests keeps the chosen cycle', () => {
    const kept: CyclesState = { anchor: 3, selected: null, showTests: true };
    const memory = settled('#cycles?c=ui/x.ts&tests=1', kept);
    const step = stepOf(memory, '#cycles?c=ui/x.ts&tests=1', { ...kept, showTests: false });
    assert.deepEqual(step.write, { mode: 'replace', fragment: '#cycles?c=ui/x.ts' });
  });
});

describe('codecStep history for the hotspot centre', () => {
  const HOT_GRAPH = hotGraph();
  const HOT_CODEC = hotCodecOf();
  const START: HotState = {
    file: null,
    measure: 'in',
    by: [],
    imp: [],
    selected: null,
    showTests: false,
  };

  function hotStep(memory: CodecMemory, fragment: string, state: HotState) {
    return codecStep(memory, {
      codec: HOT_CODEC,
      graph: HOT_GRAPH,
      link: { ...linkOf(fragment), view: 'hot' },
      state,
    });
  }

  it('replaces when the measure changes and the default centre stays', () => {
    const memory = hotStep(FRESH, '#hot', START).memory;
    const step = hotStep(memory, '#hot', { ...START, measure: 'both' });
    assert.deepEqual(step.write, { mode: 'replace', fragment: '#hot?measure=both' });
  });

  it('pushes when the measure moves the default centre', () => {
    const memory = hotStep(FRESH, '#hot', START).memory;
    const step = hotStep(memory, '#hot', { ...START, measure: 'out' });
    assert.equal(step.write?.mode, 'push');
  });

  it('replaces when the measure change leaves the chosen centre', () => {
    const chosen: HotState = { ...START, file: 2 };
    const memory = hotStep(FRESH, '#hot?f=lib/b.ts', chosen).memory;
    const step = hotStep(memory, '#hot?f=lib/b.ts', { ...chosen, measure: 'both' });
    assert.equal(step.write?.mode, 'replace');
  });
});
