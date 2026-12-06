import { baseName } from '#src/features/analysis/lib/baseName.ts';
import { folderOf } from '#src/features/analysis/lib/folderOf.ts';

const TSCONFIG_NAME = /^tsconfig(?:\..+)?\.json$/u;

export function tsconfigVariants(paths: string[], folder: string): string[] {
  return paths
    .filter((path) => folderOf(path) === folder && TSCONFIG_NAME.test(baseName(path)))
    .toSorted();
}
