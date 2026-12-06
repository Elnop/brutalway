import { baseName } from '#src/features/analysis/lib/baseName.ts';
import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { joinPath } from '#src/features/analysis/lib/joinPath.ts';
import { readTsconfig } from '#src/features/analysis/lib/readTsconfig.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

const TSCONFIG_VARIANT = /^tsconfig\..+\.json$/u;

async function declaresPaths(fs: SourceFs, tsconfigPath: string): Promise<boolean> {
  const tsconfig = await readTsconfig(fs, tsconfigPath);
  return tsconfig !== null && Object.keys(tsconfig.paths).length > 0;
}

export async function chooseTsconfig(fs: SourceFs, folder: string): Promise<string | null> {
  const base = joinPath(folder, 'tsconfig.json');
  const hasBase = fs.paths.includes(base);
  const variants = fs.paths
    .filter((path) => folderOf(path) === folder && TSCONFIG_VARIANT.test(baseName(path)))
    .toSorted();
  for (const candidate of hasBase ? [base, ...variants] : variants) {
    if (await declaresPaths(fs, candidate)) {
      return candidate;
    }
  }
  return hasBase ? base : null;
}
