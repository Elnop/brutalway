import { folderOf } from '#src/features/analysis/lib/folderOf.ts';
import { normalizePath } from '#src/features/analysis/lib/normalizePath.ts';
import { readCompilerOptions } from '#src/features/analysis/lib/readCompilerOptions.ts';
import { readTsconfigPaths } from '#src/features/analysis/lib/readTsconfigPaths.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';
import type { TsconfigPaths } from '#src/features/analysis/types/ResolutionTypes.ts';

export async function readTsconfig(
  fs: SourceFs,
  tsconfigPath: string,
): Promise<TsconfigPaths | null> {
  const text = await fs.read(tsconfigPath);
  const options = text === null ? null : readCompilerOptions(text);
  if (text === null || options === null) {
    return null;
  }
  const baseUrl = options['baseUrl'];
  const baseFolder =
    typeof baseUrl === 'string'
      ? normalizePath(folderOf(tsconfigPath), baseUrl)
      : folderOf(tsconfigPath);
  return baseFolder === null ? null : { baseFolder, paths: readTsconfigPaths(text) ?? {} };
}
