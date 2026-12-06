import { extractCssImports } from '#src/features/analysis/lib/extractCssImports.ts';
import { extractImports } from '#src/features/analysis/lib/extractImports.ts';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

export function readImports(path: string, code: string): RawImport[] {
  return path.endsWith('.css') ? extractCssImports(code) : extractImports(path, code);
}
