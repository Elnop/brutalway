import { joinPath } from '#src/features/analysis/lib/joinPath.ts';
import { readTsconfig } from '#src/features/analysis/lib/readTsconfig.ts';
import { tsconfigVariants } from '#src/features/analysis/lib/tsconfigVariants.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

async function declaresPaths(fs: SourceFs, tsconfigPath: string): Promise<boolean> {
  const tsconfig = await readTsconfig(fs, tsconfigPath);
  return tsconfig !== null && Object.keys(tsconfig.paths).length > 0;
}

export async function chooseTsconfig(fs: SourceFs, folder: string): Promise<string | null> {
  const base = joinPath(folder, 'tsconfig.json');
  const all = tsconfigVariants(fs.paths, folder);
  const hasBase = all.includes(base);
  const variants = all.filter((path) => path !== base);
  for (const candidate of hasBase ? [base, ...variants] : variants) {
    if (await declaresPaths(fs, candidate)) {
      return candidate;
    }
  }
  return hasBase ? base : null;
}
