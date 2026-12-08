import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseFile, parseMeasure } from '#src/features/app/lib/parseHotChoice.ts';
import { recordOf } from '#test/support/lib/fragments.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';

const ROWS = [
  { file: 1, value: 3 },
  { file: 2, value: 2 },
];

describe('parseMeasure', () => {
  it('reads a known measure and defaults to in', () => {
    assert.deepEqual(parseMeasure(recordOf('#hot?measure=both')), { patch: 'both', ignored: [] });
    assert.deepEqual(parseMeasure(recordOf('#hot')), { patch: 'in', ignored: [] });
  });

  it('ignores an unknown value and a repeated key', () => {
    assert.deepEqual(parseMeasure(recordOf('#hot?measure=many')), {
      patch: 'in',
      ignored: ['measure=many'],
    });
    assert.deepEqual(parseMeasure(recordOf('#hot?measure=out&measure=in')).ignored, ['measure=in']);
  });
});

describe('parseFile', () => {
  it('reads the path of a ranked file', () => {
    const parsed = parseFile(recordOf('#hot?f=lib/b.ts'), hotGraph(), ROWS);
    assert.deepEqual(parsed, { patch: 2, ignored: [] });
  });

  it('ignores a file that is unknown or not ranked', () => {
    assert.deepEqual(parseFile(recordOf('#hot?f=nowhere.ts'), hotGraph(), ROWS).ignored, [
      'f=nowhere.ts',
    ]);
    assert.deepEqual(parseFile(recordOf('#hot?f=app/main.ts'), hotGraph(), ROWS).patch, null);
  });

  it('has no file when the key is missing', () => {
    assert.deepEqual(parseFile(recordOf('#hot'), hotGraph(), ROWS), { patch: null, ignored: [] });
  });
});
