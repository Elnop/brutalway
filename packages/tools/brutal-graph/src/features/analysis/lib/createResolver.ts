import { aliasTargets } from '#src/features/analysis/lib/aliasTargets.ts';
import { fileCandidates } from '#src/features/analysis/lib/fileCandidates.ts';
import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { isPathSpecifier } from '#src/features/analysis/lib/isPathSpecifier.ts';
import { normalizePath } from '#src/features/analysis/lib/normalizePath.ts';
import { packageNameOf } from '#src/features/analysis/lib/packageNameOf.ts';
import { readTsconfig } from '#src/features/analysis/lib/readTsconfig.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type {
  Resolution,
  Resolver,
  TsconfigPaths,
} from '#src/features/analysis/types/ResolutionTypes.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

const UNRESOLVED: Resolution = { kind: 'unresolved' };

async function readTsconfigs(
  fs: SourceFs,
  projects: Project[],
): Promise<Map<string, TsconfigPaths>> {
  const tsconfigs = new Map<string, TsconfigPaths>();
  for (const project of projects) {
    const tsconfig =
      project.tsconfigPath === null ? null : await readTsconfig(fs, project.tsconfigPath);
    if (tsconfig) {
      tsconfigs.set(project.path, tsconfig);
    }
  }
  return tsconfigs;
}

function pathBase(fromPath: string, specifier: string): string | null {
  return specifier.startsWith('/') ? null : normalizePath(folderOf(fromPath), specifier);
}

function asResolution(path: string | undefined): Resolution {
  return path === undefined ? UNRESOLVED : { kind: 'file', path };
}

function findFile(files: Set<string>, base: string | null): string | undefined {
  return base === null ? undefined : fileCandidates(base).find((candidate) => files.has(candidate));
}

export async function createResolver(fs: SourceFs, projects: Project[]): Promise<Resolver> {
  const files = new Set(fs.paths);
  const tsconfigs = await readTsconfigs(fs, projects);
  return {
    resolve: (fromPath, specifier, project) => {
      if (isPathSpecifier(specifier)) {
        return asResolution(findFile(files, pathBase(fromPath, specifier)));
      }
      const aliased = aliasTargets(tsconfigs.get(project.path), specifier)
        .map((base) => findFile(files, base))
        .find((path) => path !== undefined);
      const name = packageNameOf(specifier);
      if (aliased !== undefined || name === null) {
        return asResolution(aliased);
      }
      return { kind: 'external', name };
    },
  };
}
