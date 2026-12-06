import { scanFile } from '#src/features/analysis/lib/scanFile.ts';
import type { FileScan } from '#src/features/analysis/types/AnalyzeTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';

export function scanFiles(context: ImportContext, paths: string[], codes: string[]): FileScan[] {
  const indexOf = new Map(paths.map((path, index) => [path, index]));
  return paths.map((path, index) => scanFile(context, indexOf, path, codes[index] ?? ''));
}
