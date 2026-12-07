import { parseSync } from 'oxc-parser';
import { extractCssImports } from '#src/features/analysis/lib/extractCssImports.ts';
import { findModuleImports } from '#src/features/analysis/lib/findModuleImports.ts';
import { findNetworkCalls } from '#src/features/analysis/lib/findNetworkCalls.ts';
import { findRequires } from '#src/features/analysis/lib/findRequires.ts';
import { langOfPath } from '#src/features/analysis/lib/langOfPath.ts';
import type { SourceReading } from '#src/features/analysis/types/ImportsTypes.ts';

export function extractSource(path: string, code: string): SourceReading {
  if (path.endsWith('.css')) {
    return { imports: extractCssImports(code), calls: [] };
  }
  const { module, program } = parseSync(path, code, { lang: langOfPath(path) });
  return {
    imports: [...findModuleImports(module, code), ...findRequires(program)],
    calls: findNetworkCalls(program, module),
  };
}
