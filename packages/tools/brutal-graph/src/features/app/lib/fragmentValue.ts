import type { Parsed } from '#src/features/app/AppTypes.ts';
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

export function parseTests(record: FragmentRecord): Parsed<boolean> {
  const { value, extra } = firstOf(record, 'tests');
  return {
    patch: value === '1',
    ignored: [...ignoredWhen(value !== '1', 'tests', value), ...extra],
  };
}

export function strayEntries(record: FragmentRecord, ownKeys: ReadonlySet<string>): string[] {
  return Object.entries(record)
    .filter(([key]) => !ownKeys.has(key))
    .flatMap(([key, values]) => values.map((value) => entry(key, value)));
}
