import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

const IMPORT_RULE = /@import\s+(?:url\(\s*)?(?:"([^"]+)"|'([^']+)'|([^\s"')]+))/gu;
const REMOTE_URL = /^(?:https?:)?\/\//u;

export function extractCssImports(code: string): RawImport[] {
  const imports: RawImport[] = [];
  for (const match of code.matchAll(IMPORT_RULE)) {
    const specifier = match[1] ?? match[2] ?? match[3];
    if (specifier !== undefined && !REMOTE_URL.test(specifier)) {
      imports.push({ specifier, kind: 'css', offset: match.index });
    }
  }
  return imports;
}
