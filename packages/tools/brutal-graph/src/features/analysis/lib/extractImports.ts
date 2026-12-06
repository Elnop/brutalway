import { parseSync } from 'oxc-parser';
import { findModuleImports } from '#src/features/analysis/lib/findModuleImports.ts';
import { findRequires } from '#src/features/analysis/lib/findRequires.ts';
import { langOfPath } from '#src/features/analysis/lib/langOfPath.ts';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

export function extractImports(path: string, code: string): RawImport[] {
  const result = parseSync(path, code, { lang: langOfPath(path) });
  return [...findModuleImports(result.module, code), ...findRequires(result.program)];
}
