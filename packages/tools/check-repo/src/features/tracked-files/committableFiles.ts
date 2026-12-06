import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SKIPPED_FOLDERS = new Set(['node_modules', '.git']);

function gitFiles(cwd: string): string[] | undefined {
  const run = spawnSync(
    'git',
    ['-c', 'core.quotepath=off', 'ls-files', '--cached', '--others', '--exclude-standard'],
    { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  );
  if (run.status !== 0) return undefined;
  return run.stdout.split('\n').filter((line) => line !== '' && existsSync(join(cwd, line)));
}

function walkedFiles(cwd: string, folder = ''): string[] {
  return readdirSync(join(cwd, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = folder === '' ? entry.name : `${folder}/${entry.name}`;
    if (entry.isDirectory()) return SKIPPED_FOLDERS.has(entry.name) ? [] : walkedFiles(cwd, path);
    return [path];
  });
}

export function committableFiles(cwd: string): string[] {
  return (gitFiles(cwd) ?? walkedFiles(cwd)).toSorted();
}
