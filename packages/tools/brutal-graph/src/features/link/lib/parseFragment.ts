import type { FragmentRecord, ParsedFragment } from '#src/features/link/LinkTypes.ts';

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

function addPair(record: FragmentRecord, pair: string): void {
  const [rawKey, rawValue] = splitPair(pair);
  const key = decodeComponent(rawKey);
  const value = decodeComponent(rawValue);
  if (key === null || value === null || key === '') return;
  (record[key] ??= []).push(value);
}

function splitView(body: string): [string, string] {
  const separator = body.indexOf('?');
  return separator === -1 ? [body, ''] : [body.slice(0, separator), body.slice(separator + 1)];
}

export function parseFragment(hash: string): ParsedFragment {
  const [view, query] = splitView(hash.startsWith('#') ? hash.slice(1) : hash);
  const record: FragmentRecord = {};
  for (const pair of query.split('&')) {
    if (pair !== '') addPair(record, pair);
  }
  return { view, record };
}
