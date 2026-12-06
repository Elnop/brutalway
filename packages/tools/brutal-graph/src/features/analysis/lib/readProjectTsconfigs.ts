import { readTsconfig } from '#src/features/analysis/lib/readTsconfig.ts';
import { tsconfigVariants } from '#src/features/analysis/lib/tsconfigVariants.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type { TsconfigPaths } from '#src/features/analysis/types/ResolutionTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

function tsconfigOrder(fs: SourceFs, project: Project): string[] {
  const others = tsconfigVariants(fs.paths, project.path).filter(
    (path) => path !== project.tsconfigPath,
  );
  return project.tsconfigPath === null ? others : [project.tsconfigPath, ...others];
}

async function readOwnTsconfigs(fs: SourceFs, project: Project): Promise<TsconfigPaths[]> {
  const tsconfigs: TsconfigPaths[] = [];
  for (const path of tsconfigOrder(fs, project)) {
    const tsconfig = await readTsconfig(fs, path);
    if (tsconfig) {
      tsconfigs.push(tsconfig);
    }
  }
  return tsconfigs;
}

export async function readProjectTsconfigs(
  fs: SourceFs,
  projects: Project[],
): Promise<Map<string, TsconfigPaths[]>> {
  const tsconfigs = new Map<string, TsconfigPaths[]>();
  for (const project of projects) {
    tsconfigs.set(project.path, await readOwnTsconfigs(fs, project));
  }
  return tsconfigs;
}
