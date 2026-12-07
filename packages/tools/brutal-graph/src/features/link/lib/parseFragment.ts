import type { ParsedFragment } from '#src/shared/fragment-format/FragmentTypes.ts';

function decodeComponent(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}

function splitPair(pair: string): [string, string] {
  const separator = pair.indexOf('=');
  return separator === -1 ? [pair, ''] : [pair.slice(0, separator), pair.slice(separator + 1)];
}

function addPair(collected: Map<string, string[]>, pair: string): void {
  const [rawKey, rawValue] = splitPair(pair);
  const key = decodeComponent(rawKey);
  const value = decodeComponent(rawValue);
  if (key === null || value === null || key === '') return;
  collected.set(key, [...(collected.get(key) ?? []), value]);
}

function splitView(body: string): [string, string] {
  const separator = body.indexOf('?');
  return separator === -1 ? [body, ''] : [body.slice(0, separator), body.slice(separator + 1)];
}

export function parseFragment(hash: string): ParsedFragment {
  const [view, query] = splitView(hash.startsWith('#') ? hash.slice(1) : hash);
  const collected = new Map<string, string[]>();
  for (const pair of query.split('&')) {
    if (pair !== '') addPair(collected, pair);
  }
  return { view, record: Object.fromEntries(collected) };
}
