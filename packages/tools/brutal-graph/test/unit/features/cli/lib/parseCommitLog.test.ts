import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseCommitLog } from '#src/features/cli/lib/parseCommitLog.ts';

const FIELD = '\u001f';
const RECORD = '\u001e';

function line(sha: string, parents: string, date: string, subject: string): string {
  return [sha, parents, date, subject].join(FIELD) + RECORD;
}

describe('parseCommitLog', () => {
  it('reads the sha, the first parent, the date and the subject of each commit', () => {
    const text = [
      line('c3', 'c2 other', '2026-03-01T00:00:00+00:00', 'third: with colon'),
      line('c1', '', '2026-01-01T00:00:00+00:00', 'first'),
    ].join('\n');
    assert.deepEqual(parseCommitLog(text), [
      { sha: 'c3', parent: 'c2', subject: 'third: with colon', date: '2026-03-01T00:00:00+00:00' },
      { sha: 'c1', parent: null, subject: 'first', date: '2026-01-01T00:00:00+00:00' },
    ]);
  });

  it('gives an empty list for an empty log', () => {
    assert.deepEqual(parseCommitLog(''), []);
    assert.deepEqual(parseCommitLog('\n'), []);
  });
});
