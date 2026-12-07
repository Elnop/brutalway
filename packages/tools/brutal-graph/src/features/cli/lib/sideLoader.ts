import type { Analyze, LoadSide, Side } from '#src/features/cli/CliTypes.ts';
import { gitSourceFs } from '#src/features/cli/lib/gitSourceFs.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';

export function sideLoader(root: string, analyze: Analyze): LoadSide {
  return async function load(commit): Promise<Side> {
    const fs = commit === null ? await nodeSourceFs(root) : await gitSourceFs(root, commit);
    return { fs, graph: await analyze(fs, commit) };
  };
}
