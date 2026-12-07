import type { DocsPageData } from '@/features/docs/DocsTypes.ts';
import { isRecord } from '@/features/docs/lib/isRecord.ts';

function isPageData(value: unknown): value is DocsPageData {
  return (
    isRecord(value) &&
    typeof value['markdown'] === 'string' &&
    Array.isArray(value['entries']) &&
    Array.isArray(value['categories'])
  );
}

export function parsePageData(text: string | null): DocsPageData | undefined {
  if (text === null || text === '') return undefined;
  try {
    const value: unknown = JSON.parse(text);
    return isPageData(value) ? value : undefined;
  } catch {
    return undefined;
  }
}
