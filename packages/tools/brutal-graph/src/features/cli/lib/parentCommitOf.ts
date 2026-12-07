import { runGit } from '#src/features/cli/lib/runGit.ts';

export async function parentCommitOf(
  root: string,
  commit: string,
): Promise<string | { error: string }> {
  try {
    const output = await runGit({
      cwd: root,
      args: ['rev-parse', '--verify', '--quiet', '--end-of-options', `${commit}^1^{commit}`],
    });
    return output.toString('utf8').trim();
  } catch {
    return { error: 'Ce commit n’a pas de parent à comparer.' };
  }
}
