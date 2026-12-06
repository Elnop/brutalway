import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { parseJsonc } from '#src/features/analysis/lib/parseJsonc.ts';

export function readCompilerOptions(text: string): Record<string, unknown> | null {
  const options = parseJsonc(text)?.['compilerOptions'];
  return isRecord(options) ? options : null;
}
