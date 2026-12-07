import type { Comparison, GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';
import { isRecord, isString } from '#src/shared/graph-format/lib/jsonGuards.ts';
import { readGraphDocument } from '#src/shared/graph-format/lib/readGraphDocument.ts';

const INVALID = 'Réponse de comparaison invalide.';

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function isDiff(value: unknown): value is GraphDiff {
  return isRecord(value) && isString(value.diffFormatVersion);
}

function errorOf(document: unknown): string | null {
  return isRecord(document) && isString(document.error) ? document.error : null;
}

export function parseComparisonJson(text: string): Comparison | { error: string } {
  const document = parseJson(text);
  const failure = errorOf(document);
  if (failure !== null) {
    return { error: failure };
  }
  if (!isRecord(document) || !isDiff(document.diff)) {
    return { error: INVALID };
  }
  const base = readGraphDocument(document.base);
  const head = readGraphDocument(document.head);
  if ('error' in base || 'error' in head) {
    return { error: INVALID };
  }
  return {
    base: base.graph,
    head: head.graph,
    diff: document.diff,
    ...(document.truncated === true ? { truncated: true } : {}),
  };
}
