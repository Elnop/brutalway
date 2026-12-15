import { platformOf } from '#src/shared/features/source-names/lib/platformOf.ts';

export function platformBase(fileName: string, platforms?: readonly string[]): string {
  if (platformOf(fileName, platforms) === undefined) return fileName;
  const parts = fileName.split('.');
  return [...parts.slice(0, -2), parts.at(-1)].join('.');
}
