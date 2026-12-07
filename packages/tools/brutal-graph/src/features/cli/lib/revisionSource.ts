import type { ComparisonContext } from '#src/features/cli/CliTypes.ts';
import { commitOf } from '#src/features/cli/lib/commitOf.ts';
import { listedPath } from '#src/features/cli/lib/listedPath.ts';
import { runGit } from '#src/features/cli/lib/runGit.ts';
import { isSafeRef } from '#src/shared/graph-format/lib/isSafeRef.ts';

async function listedAt(
  context: ComparisonContext,
  commit: string,
  path: string,
): Promise<string | null> {
  try {
    return listedPath((await context.load(commit)).graph, path);
  } catch {
    return null;
  }
}

export async function revisionSource(
  context: ComparisonContext,
  rev: string,
  path: string | null,
): Promise<string | null> {
  const commit = isSafeRef(rev) && path !== null ? await commitOf(context.root, rev) : null;
  const listed =
    typeof commit === 'string' && path !== null ? await listedAt(context, commit, path) : null;
  if (typeof commit !== 'string' || listed === null) {
    return null;
  }
  const args = ['show', '--end-of-options', `${commit}:${listed}`];
  return runGit({ cwd: context.root, args }).then(
    (text) => text.toString('utf8'),
    () => null,
  );
}
