import type { HotGroup } from '#src/features/app/AppTypes.ts';

export function hotGroupOf(key: string, count: number): HotGroup {
  return {
    key,
    label: key === '' ? 'racine' : key,
    count,
    typeOnly: 0,
    files: Array.from({ length: count }, (_, file) => ({ file, typeOnly: false })),
    parts: [],
    openable: true,
  };
}
