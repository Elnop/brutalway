import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import { readGitRenames } from '#src/features/cli/lib/readGitRenames.ts';
import { firstState } from '#test/support/lib/historyFiles.ts';
import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';
import { historyRepo } from '#test/support/lib/historyRepo.ts';

const repos: HistoryRepo[] = [];

after(async () => {
  await Promise.all(repos.map((repo) => repo.remove()));
});

async function renamedRepo() {
  const repo = await historyRepo();
  repos.push(repo);
  await repo.write(firstState());
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'first');
  const first = repo.git('rev-parse', 'HEAD');
  await repo.move('src/old.ts', 'src/renamed.ts');
  return { repo, first };
}

describe('readGitRenames', () => {
  it('reads the renames between two commits', async () => {
    const { repo, first } = await renamedRepo();
    repo.git('add', '-A');
    repo.git('commit', '--quiet', '-m', 'second');
    const renames = await readGitRenames(repo.root, first, repo.git('rev-parse', 'HEAD'));
    assert.deepEqual(renames, [{ from: 'src/old.ts', to: 'src/renamed.ts' }]);
  });

  it('reads the renames to the working tree and leaves the index alone', async () => {
    const { repo, first } = await renamedRepo();
    const renames = await readGitRenames(repo.root, first, null);
    assert.deepEqual(renames, [{ from: 'src/old.ts', to: 'src/renamed.ts' }]);
    assert.equal(repo.git('diff', '--cached', '--name-only'), '');
  });
});
