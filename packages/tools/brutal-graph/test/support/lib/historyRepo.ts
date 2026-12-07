import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';

const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null',
};

export async function historyRepo(): Promise<HistoryRepo> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-history-'));
  function git(...args: string[]): string {
    return execFileSync('git', args, { cwd: root, env: GIT_ENV, encoding: 'utf8' }).trim();
  }
  git('init', '--quiet', '--initial-branch', 'main');
  return {
    root,
    git,
    write: async (files) => {
      for (const [path, content] of Object.entries(files)) {
        await mkdir(dirname(join(root, path)), { recursive: true });
        await writeFile(join(root, path), content);
      }
    },
    move: async (from, to) => {
      await mkdir(dirname(join(root, to)), { recursive: true });
      await rename(join(root, from), join(root, to));
    },
    remove: () => rm(root, { recursive: true, force: true }),
  };
}
