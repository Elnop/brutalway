import type { CompareInput } from '#src/features/cli/CliTypes.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { readGitRenames } from '#src/features/cli/lib/readGitRenames.ts';
import { changedPaths } from '#src/shared/graph-format/lib/changedPaths.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
import { listSourceFiles } from '#src/shared/source-fs/lib/listSourceFiles.ts';

export async function compareFileSystems(input: CompareInput): Promise<Comparison> {
  const { refs } = input;
  const [base, head, renames] = await Promise.all([
    input.analyze(input.baseFs, refs.base),
    input.analyze(input.headFs, refs.head),
    readGitRenames(input.root, refs.base, refs.head),
  ]);
  const changed = await changedPaths(
    input.baseFs,
    input.headFs,
    listSourceFiles(input.headFs),
    renames,
  );
  return { base, head, diff: diffGraphs(base, head, renames, changed) };
}
