import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';

export function entry(key: string, value: string): string {
  return `${key}=${value}`;
}

export function firstOf(
  record: FragmentRecord,
  key: string,
): { value: string | null; extra: string[] } {
  const [value = null, ...rest] = record[key] ?? [];
  return { value, extra: rest.map((other) => entry(key, other)) };
}

export function ignoredWhen(rejected: boolean, key: string, value: string | null): string[] {
  return rejected && value !== null ? [entry(key, value)] : [];
}
