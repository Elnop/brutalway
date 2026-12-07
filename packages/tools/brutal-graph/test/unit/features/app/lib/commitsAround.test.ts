import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { commitsAround } from '#src/features/app/lib/commitsAround.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

const HISTORY: CommitInfo[] = Array.from({ length: 7 }, (_, index) => ({
  sha: `c${6 - index}`,
  parent: index === 6 ? null : `c${5 - index}`,
  subject: 's',
  date: 'd',
}));

function listerOf(pageSize: number) {
  const asked: Array<string | undefined> = [];
  function list(from?: string): Promise<CommitInfo[]> {
    asked.push(from);
    const start = from === undefined ? 0 : HISTORY.findIndex((commit) => commit.sha === from);
    return Promise.resolve(start === -1 ? [] : HISTORY.slice(start, start + pageSize));
  }
  return { asked, list };
}

describe('commitsAround', () => {
  it('gives the tip when it holds the head', async () => {
    const { asked, list } = listerOf(5);
    const commits = await commitsAround(list, 'c4');
    assert.equal(commits.length, 5);
    assert.deepEqual(asked, [undefined]);
  });

  it('pages back until it holds an old head, so the newer commits stay reachable', async () => {
    const { list } = listerOf(3);
    const commits = await commitsAround(list, 'c0');
    assert.deepEqual(
      commits.map((commit) => commit.sha),
      ['c6', 'c5', 'c4', 'c3', 'c2', 'c1', 'c0'],
    );
  });

  it('lists from the head when it is not in the history of the tip', async () => {
    const { asked, list } = listerOf(3);
    await commitsAround(list, 'side');
    assert.equal(asked.at(-1), 'side');
  });
});
