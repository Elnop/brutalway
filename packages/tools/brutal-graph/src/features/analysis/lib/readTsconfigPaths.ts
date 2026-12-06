import { stripJsonComments } from '#src/features/analysis/lib/stripJsonComments.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function readTsconfigPaths(text: string): Record<string, string[]> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonComments(text));
  } catch {
    return null;
  }
  if (!isRecord(parsed) || !isRecord(parsed['compilerOptions'])) {
    return null;
  }
  const paths = parsed['compilerOptions']['paths'];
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
