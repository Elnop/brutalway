import { externalUseOfImport } from '#src/features/analysis/lib/externalUseOfImport.ts';
import { resolveImport } from '#src/features/analysis/lib/resolveImport.ts';
import type { FileScan, ImportSite } from '#src/features/analysis/types/AnalyzeTypes.ts';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

export function recordImport(scan: FileScan, site: ImportSite, raw: RawImport): void {
  const resolution = resolveImport(site.context, site.path, raw);
  const from = site.indexOf.get(site.path);
  const to = resolution.kind === 'file' ? site.indexOf.get(resolution.path) : undefined;
  if (from !== undefined && to !== undefined) {
    scan.links.push({ from, to, kind: raw.kind });
  } else if (resolution.kind === 'external') {
    scan.externalUses.push(externalUseOfImport(resolution.name, raw, site.locate));
  } else if (resolution.kind === 'asset') {
    scan.assets += 1;
  } else if (!scan.unresolved.includes(raw.specifier)) {
    scan.unresolved.push(raw.specifier);
  }
}
