import { createLocator } from '#src/features/analysis/lib/createLocator.ts';
import { externalUseOfCall } from '#src/features/analysis/lib/externalUseOfCall.ts';
import { extractSource } from '#src/features/analysis/lib/extractSource.ts';
import { recordImport } from '#src/features/analysis/lib/recordImport.ts';
import type { FileScan } from '#src/features/analysis/types/AnalyzeTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';

export function scanFile(
  context: ImportContext,
  indexOf: Map<string, number>,
  path: string,
  code: string,
): FileScan {
  const scan: FileScan = { links: [], externalUses: [], unresolved: [], assets: 0 };
  const site = { context, indexOf, path, locate: createLocator(code) };
  const { imports, calls } = extractSource(path, code);
  for (const raw of imports) {
    recordImport(scan, site, raw);
  }
  scan.externalUses.push(...calls.map((call) => externalUseOfCall(call, site.locate)));
  return scan;
}
