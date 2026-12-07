import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HistoryWriter } from '#src/features/root/RootTypes.ts';
import { historyWrite } from '#src/features/root/lib/historyWrite.ts';

function recordingHistory(): { calls: string[]; history: HistoryWriter } {
  const calls: string[] = [];
  return {
    calls,
    history: {
      pushState: (_data, _unused, url) => calls.push(`push ${url}`),
      replaceState: (_data, _unused, url) => calls.push(`replace ${url}`),
    },
  };
}

describe('historyWrite', () => {
  it('pushes or replaces the fragment', () => {
    const { calls, history } = recordingHistory();
    historyWrite(history, '', 'push', '#simple');
    historyWrite(history, '#simple', 'replace', '#simple?depth=3');
    assert.deepEqual(calls, ['push #simple', 'replace #simple?depth=3']);
  });

  it('skips a write equal to the current hash', () => {
    const { calls, history } = recordingHistory();
    historyWrite(history, '#simple', 'push', '#simple');
    historyWrite(history, '', 'push', '#');
    assert.deepEqual(calls, []);
  });

  it('writes a lone hash to leave a view', () => {
    const { calls, history } = recordingHistory();
    historyWrite(history, '#simple', 'push', '#');
    assert.deepEqual(calls, ['push #']);
  });

  it('survives a history that throws', () => {
    const throwing = {
      pushState: () => {
        throw new Error('blocked');
      },
      replaceState: () => {
        throw new Error('blocked');
      },
    };
    assert.doesNotThrow(() => historyWrite(throwing, '', 'push', '#simple'));
  });
});
