import type { CompareInput } from '#src/features/cli/CliTypes.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { readGitRenames } from '#src/features/cli/lib/readGitRenames.ts';
import { changedPaths } from '#src/shared/graph-format/lib/changedPaths.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
import { listSourceFiles } from '#src/shared/source-fs/lib/listSourceFiles.ts';

export async function compareFileSystems(input: CompareInput): Promise<Comparison> {
  const { refs } = input;
  const renames = await readGitRenames(input.root, refs.base, refs.head);
  const { base, head } = input;
  const changed = await changedPaths(base.fs, head.fs, listSourceFiles(head.fs), renames);
  return {
    base: base.graph,
    head: head.graph,
    diff: diffGraphs(base.graph, head.graph, renames, changed),
  };
}
