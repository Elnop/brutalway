import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CodecMemory, CyclesState } from '#src/features/app/AppTypes.ts';
import { codecStep } from '#src/features/app/lib/codecStep.ts';
import { cyclesCodecOf } from '#test/support/lib/cyclesCodecOf.ts';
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
