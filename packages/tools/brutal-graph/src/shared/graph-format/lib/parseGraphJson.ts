import type { ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { readGraphDocument } from '#src/shared/graph-format/lib/readGraphDocument.ts';

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function parseGraphJson(text: string): ParsedGraph {
  const document = parseJson(text);
  if (document === undefined) {
    return { error: 'The file is not valid JSON.' };
  }
  return readGraphDocument(document);
}
