import { baseName } from '#src/features/analysis/lib/baseName.ts';
import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { joinPath } from '#src/features/analysis/lib/joinPath.ts';
import { readTsconfigPaths } from '#src/features/analysis/lib/readTsconfigPaths.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';

const TSCONFIG_VARIANT = /^tsconfig\..+\.json$/u;

async function declaresPaths(fs: SourceFs, tsconfigPath: string): Promise<boolean> {
  const text = await fs.read(tsconfigPath);
  return text !== null && readTsconfigPaths(text) !== null;
}

export async function chooseTsconfig(fs: SourceFs, folder: string): Promise<string | null> {
  const base = joinPath(folder, 'tsconfig.json');
  if (fs.paths.includes(base)) {
    return base;
  }
  const variants = fs.paths.filter(
    (path) => folderOf(path) === folder && TSCONFIG_VARIANT.test(baseName(path)),
  );
  for (const variant of variants) {
    if (await declaresPaths(fs, variant)) {
      return variant;
    }
  }
  return null;
}
