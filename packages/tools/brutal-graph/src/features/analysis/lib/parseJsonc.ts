import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { stripJsonComments } from '#src/features/analysis/lib/stripJsonComments.ts';

export function parseJsonc(text: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(stripJsonComments(text));
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
