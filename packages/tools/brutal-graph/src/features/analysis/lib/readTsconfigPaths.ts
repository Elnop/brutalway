import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { readCompilerOptions } from '#src/features/analysis/lib/readCompilerOptions.ts';

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function readTsconfigPaths(text: string): Record<string, string[]> | null {
  const paths = readCompilerOptions(text)?.['paths'];
  if (!isRecord(paths)) {
    return null;
  }
  const result: Record<string, string[]> = {};
  for (const [pattern, targets] of Object.entries(paths)) {
    if (isStringArray(targets)) {
      result[pattern] = targets;
    }
  }
  return result;
}
