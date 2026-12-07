import { runGit } from '#src/features/cli/lib/runGit.ts';

export async function requireGitRepository(root: string): Promise<{ error: string } | null> {
  try {
    await runGit({ cwd: root, args: ['rev-parse', '--is-inside-work-tree'] });
    return null;
  } catch {
    return { error: `${root} is not a git repository` };
  }
}
