import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotMeasure } from '#src/features/app/AppTypes.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const MAIN = 'f:0';
const A = 'f:1';
const B = 'f:2';
const TEST_FILE = 'f:3';
const VIEW = 'f:4';

function valuesOf(
  measure: HotMeasure,
  changes: Parameters<typeof layerContextOf>[1] = {},
): ReturnType<typeof hotValues> {
  const layerState = measure === 'in' ? {} : { 'hot.measure': [measure] };
  return hotValues(hotContextOf({ layerState, ...changes }));
}

function labelsOf(values: ReturnType<typeof hotValues>): string[] {
  return values.ranking.map((entry) => entry.item.label);
}

describe('hotValues', () => {
  it('counts the distinct files importing a file, whatever the import kind', () => {
    const { nodes } = valuesOf('in');
    assert.equal(nodes.get(A), 4);
    assert.equal(nodes.get(B), 2);
    assert.equal(nodes.get(MAIN), 0);
  });

  it('counts the distinct files a file imports', () => {
    const { nodes } = valuesOf('out');
    assert.equal(nodes.get(MAIN), 2);
    assert.equal(nodes.get(VIEW), 2);
    assert.equal(nodes.get(A), 0);
  });

  it('adds both directions for both', () => {
    const { nodes } = valuesOf('both');
    assert.equal(nodes.get(A), 4);
    assert.equal(nodes.get(B), 3);
    assert.equal(nodes.get(MAIN), 2);
  });

  it('leaves the hidden test files out of the counts, like the details panel', () => {
    const { nodes } = valuesOf('in', { hideTests: true });
    assert.equal(nodes.get(A), 3);
    assert.equal(nodes.has(TEST_FILE), false);
  });

  it('sums the files of a collapsed folder', () => {
    const { nodes } = valuesOf('in', { collapsed: new Set(['lib']) });
    assert.equal(nodes.get('d:lib'), 4 + 2 + 0);
    assert.equal(nodes.has(A), false);
  });

  it('scales on the largest value of the visible nodes', () => {
    assert.equal(valuesOf('in').max, 4);
    assert.equal(valuesOf('in', { collapsed: new Set(['lib']) }).max, 6);
    assert.equal(hotValues(layerContextOf(syntheticGraph(['a.ts'], []))).max, 0);
  });

  it('ranks the files by value, then by path', () => {
    assert.deepEqual(labelsOf(valuesOf('out')), [
      'app/main.ts · 2',
      'ui/v.ts · 2',
      'lib/b.ts · 1',
      'lib/c.test.ts · 1',
    ]);
    assert.deepEqual(labelsOf(valuesOf('in')), ['lib/a.ts · 4', 'lib/b.ts · 2']);
  });

  it('ranks files that are inside collapsed folders too', () => {
    const labels = labelsOf(valuesOf('in', { collapsed: new Set(['lib']) }));
    assert.equal(labels[0], 'lib/a.ts · 4');
  });

  it('keeps the ten first entries', () => {
    const paths = ['hub.ts', ...Array.from({ length: 12 }, (_, index) => `f${index}.ts`)];
    const graph = syntheticGraph(
      paths,
      paths.slice(1).map((path) => [path, 'hub.ts']),
    );
    const values = hotValues(layerContextOf(graph, { layerState: { 'hot.measure': ['out'] } }));
    assert.equal(values.ranking.length, 10);
    assert.equal(values.ranking[0]?.item.label, 'f0.ts · 1');
  });

  it('tells the collapsed folders and their strongest coupling', () => {
    const context = hotContextOf({ collapsed: new Set(['app', 'lib', 'ui']) });
    assert.equal(hotValues(context).couplingMax, 3);
    assert.deepEqual([...hotValues(context).folderKeys].toSorted(), ['d:app', 'd:lib', 'd:ui']);
  });

  it('gives an external its number of files, when its switch is on', () => {
    const on = valuesOf('in', { ext: ['package'] });
    assert.equal(on.nodes.get('x:package:react'), 2);
    assert.ok(labelsOf(on).includes('◆ react · 2'));
    const off = valuesOf('in');
    assert.equal(off.nodes.has('x:package:react'), false);
    assert.equal(
      labelsOf(off).some((label) => label.includes('react')),
      false,
    );
  });

  it('ranks an external among the files and gives it no fan-out', () => {
    const many = valuesOf('in', { ext: ['package'], hideTests: true });
    assert.equal(labelsOf(many)[0], 'lib/a.ts · 3');
    assert.equal(labelsOf(many)[1], 'lib/b.ts · 2');
    assert.equal(labelsOf(many)[2], '◆ react · 2');
    assert.equal(valuesOf('out', { ext: ['package'] }).nodes.get('x:package:react'), 0);
  });

  it('computes once per structure and measure', () => {
    const context = hotContextOf();
    assert.equal(hotValues(context), hotValues(context));
  });

  it('ranks only the files of the visible structure', () => {
    const labels = labelsOf(valuesOf('out', { cwd: 'lib' }));
    assert.deepEqual(labels, ['lib/b.ts · 1', 'lib/c.test.ts · 1']);
  });

  it('leaves the items hidden by the inactive filter out of the scale', () => {
    const filtered = valuesOf('out', { hideInactive: true, selected: 'f:3', depth: 1 });
    assert.equal(filtered.nodes.has('f:0'), false);
    assert.equal(filtered.max, 1);
    assert.equal(valuesOf('out').max, 2);
  });
});
