import type { ComparisonSource, SourceRecord } from '#src/shared/graph-format/GraphTypes.ts';
import { isSafeRef } from '#src/shared/graph-format/lib/isSafeRef.ts';

const PULL_NUMBER = /^[1-9]\d{0,8}$/u;

function firstValue(record: SourceRecord, key: string): string | null {
  return record[key]?.[0] ?? null;
}

function usableRef(value: string | null): value is string {
  return value !== null && isSafeRef(value);
}

function refsSource(base: string, head: string | null): ComparisonSource {
  return usableRef(head) ? { kind: 'commits', base, head } : { kind: 'worktree', base };
}

export function chosenSource(record: SourceRecord): ComparisonSource {
  const pr = firstValue(record, 'pr');
  const commit = firstValue(record, 'commit');
  const base = firstValue(record, 'base');
  if (pr !== null && PULL_NUMBER.test(pr)) {
    return { kind: 'pr', number: Number(pr) };
  }
  if (usableRef(commit)) {
    return { kind: 'commit', sha: commit };
  }
  return usableRef(base) ? refsSource(base, firstValue(record, 'head')) : { kind: 'default' };
}
