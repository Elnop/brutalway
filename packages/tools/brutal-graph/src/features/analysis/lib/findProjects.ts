import { IGNORED_FOLDERS } from '#src/features/analysis/configs/IgnoreConfig.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import { baseName } from '#src/features/analysis/lib/baseName.ts';
import { chooseTsconfig } from '#src/features/analysis/lib/chooseTsconfig.ts';
import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { readPackageJson } from '#src/features/analysis/lib/readPackageJson.ts';

function projectFolders(fs: SourceFs): string[] {
  const folders = fs.paths
    .filter((path) => baseName(path) === 'package.json')
    .map((path) => folderOf(path))
    .filter((folder) => !folder.split('/').some((segment) => IGNORED_FOLDERS.includes(segment)));
  return [...new Set(['', ...folders])].toSorted();
}

export async function findProjects(fs: SourceFs): Promise<Project[]> {
  const projects: Project[] = [];
  for (const folder of projectFolders(fs)) {
    const packageJson = await readPackageJson(fs, folder);
    const name = packageJson?.['name'];
    projects.push({
      path: folder,
      name: typeof name === 'string' ? name : null,
      tsconfigPath: await chooseTsconfig(fs, folder),
      packageJson,
    });
  }
  return projects;
}
