import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';

const KEPT_ESCAPES = /%(2F|3A|40|2C)/giu;

function encodeComponent(value: string): string | null {
  try {
    return encodeURIComponent(value).replaceAll(KEPT_ESCAPES, (escape) =>
      decodeURIComponent(escape),
    );
  } catch {
    return null;
  }
}

function formatPair(key: string, value: string): string[] {
  const encodedKey = encodeComponent(key);
  const encodedValue = encodeComponent(value);
  if (encodedKey === null || encodedKey === '' || encodedValue === null) return [];
  return [`${encodedKey}=${encodedValue}`];
}

export function formatFragment(view: string, record: FragmentRecord): string {
  const pairs = Object.entries(record).flatMap(([key, values]) =>
    values.flatMap((value) => formatPair(key, value)),
  );
  return pairs.length === 0 ? `#${view}` : `#${view}?${pairs.join('&')}`;
}
