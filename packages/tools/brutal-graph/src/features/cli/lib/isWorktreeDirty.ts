import { runGit } from '#src/features/cli/lib/runGit.ts';

export async function isWorktreeDirty(root: string): Promise<boolean> {
  try {
    const status = await runGit({ cwd: root, args: ['status', '--porcelain'] });
    return status.toString('utf8').trim() !== '';
  } catch {
    return false;
  }
}
