import assert from 'node:assert/strict';
import { symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { gitSourceFs } from '#src/features/cli/lib/gitSourceFs.ts';
import { firstState, secondStateChanges } from '#test/support/lib/historyFiles.ts';
import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';
import { historyRepo } from '#test/support/lib/historyRepo.ts';

const repos: HistoryRepo[] = [];

after(async () => {
  await Promise.all(repos.map((repo) => repo.remove()));
});

async function twoCommits() {
  const repo = await historyRepo();
  repos.push(repo);
  await repo.write(firstState());
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'first');
  const first = repo.git('rev-parse', 'HEAD');
  await repo.write(secondStateChanges());
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'second');
  return { repo, first, second: repo.git('rev-parse', 'HEAD') };
}

describe('gitSourceFs', () => {
  it('reads the files of a commit without checking it out', async () => {
    const { repo, first, second } = await twoCommits();
    const before = await gitSourceFs(repo.root, first);
    const after = await gitSourceFs(repo.root, second);
    assert.equal(before.root, repo.root);
    assert.deepEqual(before.paths.toSorted(), Object.keys(firstState()).toSorted());
    assert.ok(after.paths.includes('src/new.ts'));
    assert.equal(await before.read('src/b.ts'), firstState()['src/b.ts']);
    assert.equal(await after.read('src/b.ts'), secondStateChanges()['src/b.ts']);
    assert.equal(await before.read('src/new.ts'), null);
    assert.equal(repo.git('status', '--porcelain'), '');
  });

  it('lists paths relative to a sub folder of the repository', async () => {
    const { repo, second } = await twoCommits();
    const fs = await gitSourceFs(`${repo.root}/src`, second);
    assert.ok(fs.paths.includes('a.ts'));
    assert.ok(!fs.paths.includes('package.json'));
    assert.equal(await fs.read('b.ts'), secondStateChanges()['src/b.ts']);
  });

  it('reads an inner symlink through its target and drops the others', async () => {
    const repo = await historyRepo();
    repos.push(repo);
    await repo.write({ 'src/a.ts': 'export const a = 1;', 'b.ts': 'export const b = 2;' });
    await symlink('a.ts', join(repo.root, 'src/alias.ts'));
    await symlink('alias.ts', join(repo.root, 'src/chain.ts'));
    await symlink('../b.ts', join(repo.root, 'src/up.ts'));
    await symlink('../../outside.ts', join(repo.root, 'src/leak.ts'));
    await symlink('/etc/passwd', join(repo.root, 'src/absolute.ts'));
    repo.git('add', '-A');
    repo.git('commit', '--quiet', '-m', 'links');
    const fs = await gitSourceFs(repo.root, 'HEAD');
    assert.deepEqual(fs.paths, ['b.ts', 'src/a.ts', 'src/alias.ts', 'src/chain.ts', 'src/up.ts']);
    assert.equal(await fs.read('src/chain.ts'), 'export const a = 1;');
    assert.equal(await fs.read('src/up.ts'), 'export const b = 2;');
  });
});
