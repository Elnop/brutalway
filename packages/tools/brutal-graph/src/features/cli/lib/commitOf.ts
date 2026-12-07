import { runGit } from '#src/features/cli/lib/runGit.ts';

export async function commitOf(root: string, ref: string): Promise<string | { error: string }> {
  try {
    const output = await runGit({
      cwd: root,
      args: ['rev-parse', '--verify', '--quiet', '--end-of-options', `${ref}^{commit}`],
    });
    return output.toString('utf8').trim();
  } catch {
    return { error: `unknown ref "${ref}"` };
  }
}
