import type { FragmentRecord } from '#src/features/link/LinkTypes.ts';

const KEPT_ESCAPES = /%(2F|3A|40|2C)/giu;

function encodeComponent(value: string): string {
  return encodeURIComponent(value).replaceAll(KEPT_ESCAPES, (escape) => decodeURIComponent(escape));
}

export function formatFragment(view: string, record: FragmentRecord): string {
  const pairs = Object.entries(record).flatMap(([key, values]) =>
    values.map((value) => `${encodeComponent(key)}=${encodeComponent(value)}`),
  );
  return pairs.length === 0 ? `#${view}` : `#${view}?${pairs.join('&')}`;
}
