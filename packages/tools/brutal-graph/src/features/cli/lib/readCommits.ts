import { COMMITS_LIMIT } from '#src/features/cli/CliConfig.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { parseCommitLog } from '#src/features/cli/lib/parseCommitLog.ts';
import { runGit } from '#src/features/cli/lib/runGit.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

const FORMAT = `${['%H', '%P', '%cI', '%s'].join('%x1f')}%x1e`;

async function startOf(root: string, from: string | null): Promise<string | { error: string }> {
  return from === null ? 'HEAD' : commitOf(root, from);
}

export async function readCommits(
  root: string,
  from: string | null,
): Promise<CommitInfo[] | { error: string }> {
  const start = await startOf(root, from);
  if (typeof start === 'object') {
    return start;
  }
  try {
    const log = await runGit({
      cwd: root,
      args: [
        'log',
        '--first-parent',
        `--max-count=${COMMITS_LIMIT}`,
        `--format=${FORMAT}`,
        '--end-of-options',
        start,
      ],
    });
    return parseCommitLog(log.toString('utf8'));
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
