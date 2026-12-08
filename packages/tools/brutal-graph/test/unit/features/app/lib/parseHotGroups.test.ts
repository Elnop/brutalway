import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseGroups, parseSides } from '#src/features/app/lib/parseHotGroups.ts';
import { recordOf } from '#test/support/lib/fragments.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

const FOLDERS = new Set(['', 'app', 'app/f0']);

describe('parseGroups', () => {
  it('keeps folders and open rests in order, once each', () => {
    const parsed = parseGroups(recordOf('#hot?by=app&by=…&by=app&by=app/…/…'), 'by', FOLDERS);
    assert.deepEqual(parsed.patch, ['app', '…', 'app/…/…']);
    assert.deepEqual(parsed.ignored, []);
  });

  it('ignores what is neither a folder nor a rest of one', () => {
    const parsed = parseGroups(recordOf('#hot?imp=gone&imp=app/+&imp=gone/…'), 'imp', FOLDERS);
    assert.deepEqual(parsed.patch, []);
    assert.deepEqual(parsed.ignored, ['imp=gone', 'imp=app/+', 'imp=gone/…']);
  });

  it('accepts the root as a folder key', () => {
    assert.deepEqual(parseGroups(recordOf('#hot?by=%E2%80%A6'), 'by', FOLDERS).patch, ['…']);
  });
});

describe('parseSides', () => {
  it('reads both sides against the folders of the graph', () => {
    const sides = parseSides(recordOf('#hot?by=app/f0&imp=app/f9'), hubGraph([2]));
    assert.deepEqual(sides, { by: ['app/f0'], imp: [], ignored: ['imp=app/f9'] });
  });
});
