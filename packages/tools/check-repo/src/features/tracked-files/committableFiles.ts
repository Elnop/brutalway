import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fillMessage } from '#src/shared/messages/fillMessage.ts';

export function committableFiles(cwd: string): string[] {
  const run = spawnSync(
    'git',
    ['-c', 'core.quotepath=off', 'ls-files', '--cached', '--others', '--exclude-standard'],
    { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  );
  if (run.status !== 0) throw new Error(fillMessage('repo.notGit'));
  return run.stdout
    .split('\n')
    .filter((line) => line !== '' && existsSync(join(cwd, line)))
    .toSorted();
}
