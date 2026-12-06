import { readImports } from '#src/features/analysis/lib/readImports.ts';
import { resolveImport } from '#src/features/analysis/lib/resolveImport.ts';
import type { FileScan } from '#src/features/analysis/types/AnalyzeTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';

export function scanFile(
  context: ImportContext,
  indexOf: Map<string, number>,
  path: string,
  code: string,
): FileScan {
  const scan: FileScan = { links: [], externals: [], unresolved: [], assets: 0 };
  const from = indexOf.get(path);
  for (const raw of readImports(path, code)) {
    const resolution = resolveImport(context, path, raw);
    const to = resolution.kind === 'file' ? indexOf.get(resolution.path) : undefined;
    if (from !== undefined && to !== undefined) {
      scan.links.push({ from, to, kind: raw.kind });
    } else if (resolution.kind === 'external') {
      scan.externals.push(resolution.name);
    } else if (resolution.kind === 'asset') {
      scan.assets += 1;
    } else {
      if (!scan.unresolved.includes(raw.specifier)) {
        scan.unresolved.push(raw.specifier);
      }
    }
  }
  return scan;
}
