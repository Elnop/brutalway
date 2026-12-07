import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { GitRun } from '#src/features/cli/CliTypes.ts';
import { parseGitRenames } from '#src/features/cli/lib/parseGitRenames.ts';
import { runGit } from '#src/features/cli/lib/runGit.ts';
import type { Rename } from '#src/shared/graph-format/GraphTypes.ts';

const DIFF_ARGS = ['diff', '--find-renames', '--name-status', '-z', '--relative', '-l0'];

async function temporaryIndexRun(
  root: string,
  folder: string,
): Promise<Pick<GitRun, 'cwd' | 'env'>> {
  const path = await runGit({
    cwd: root,
    args: ['rev-parse', '--path-format=absolute', '--git-path', 'index'],
  });
  const temporary = join(folder, 'index');
  await copyFile(path.toString('utf8').trim(), temporary).catch(() => undefined);
  return { cwd: root, env: { ...process.env, GIT_INDEX_FILE: temporary } };
}

async function renamesToWorkingTree(root: string, base: string): Promise<Rename[]> {
  const folder = await mkdtemp(join(tmpdir(), 'brutal-graph-index-'));
  try {
    const run = await temporaryIndexRun(root, folder);
    await runGit({ ...run, args: ['add', '--all', '.'] });
    return parseGitRenames(await runGit({ ...run, args: [...DIFF_ARGS, '--cached', base] }));
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

export async function readGitRenames(
  root: string,
  base: string,
  head: string | null,
): Promise<Rename[]> {
  if (head === null) {
    return renamesToWorkingTree(root, base);
  }
  return parseGitRenames(await runGit({ cwd: root, args: [...DIFF_ARGS, base, head] }));
}
