import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { stripJsonComments } from '#src/features/analysis/lib/stripJsonComments.ts';

export function readCompilerOptions(text: string): Record<string, unknown> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonComments(text));
  } catch {
    return null;
  }
  if (!isRecord(parsed) || !isRecord(parsed['compilerOptions'])) {
    return null;
  }
  return parsed['compilerOptions'];
}
