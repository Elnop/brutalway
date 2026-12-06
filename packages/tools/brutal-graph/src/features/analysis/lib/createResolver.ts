import { aliasTargets } from '#src/features/analysis/lib/aliasTargets.ts';
import { findFile } from '#src/features/analysis/lib/findFile.ts';
import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { importsTarget } from '#src/features/analysis/lib/importsTarget.ts';
import { isPathSpecifier } from '#src/features/analysis/lib/isPathSpecifier.ts';
import { joinPath } from '#src/features/analysis/lib/joinPath.ts';
import { normalizePath } from '#src/features/analysis/lib/normalizePath.ts';
import { packageNameOf } from '#src/features/analysis/lib/packageNameOf.ts';
import { readProjectTsconfigs } from '#src/features/analysis/lib/readProjectTsconfigs.ts';
import { resolvePath } from '#src/features/analysis/lib/resolvePath.ts';
import { sourceOfBuild } from '#src/features/analysis/lib/sourceOfBuild.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type {
  Resolution,
  Resolver,
  TsconfigPaths,
} from '#src/features/analysis/types/ResolutionTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

function pathBase(fromPath: string, specifier: string): string | null {
  return specifier.startsWith('/') ? null : normalizePath(folderOf(fromPath), specifier);
}

function subpathImport(files: Set<string>, specifier: string, project: Project): Resolution {
  const target = specifier.startsWith('#') ? importsTarget(project.packageJson, specifier) : null;
  const source = target === null ? null : sourceOfBuild(target);
  return resolvePath(files, source === null ? null : joinPath(project.path, source));
}

function aliasedFile(
  tsconfigs: TsconfigPaths[],
  files: Set<string>,
  specifier: string,
): string | undefined {
  for (const tsconfig of tsconfigs) {
    const path = aliasTargets(tsconfig, specifier)
      .map((base) => findFile(files, base))
      .find((found) => found !== undefined);
    if (path !== undefined) {
      return path;
    }
  }
  return undefined;
}

export async function createResolver(fs: SourceFs, projects: Project[]): Promise<Resolver> {
  const files = new Set(fs.paths);
  const tsconfigs = await readProjectTsconfigs(fs, projects);
  return {
    resolve: (fromPath, specifier, project) => {
      if (isPathSpecifier(specifier)) {
        return resolvePath(files, pathBase(fromPath, specifier));
      }
      const subpath = subpathImport(files, specifier, project);
      if (subpath.kind !== 'unresolved') {
        return subpath;
      }
      const path = aliasedFile(tsconfigs.get(project.path) ?? [], files, specifier);
      if (path !== undefined) {
        return { kind: 'file', path };
      }
      const name = packageNameOf(specifier);
      return name === null ? { kind: 'unresolved' } : { kind: 'external', name };
    },
  };
}
