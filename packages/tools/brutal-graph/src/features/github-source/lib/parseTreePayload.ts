import type { Fetched } from '#src/features/github-source/GithubSourceTypes.ts';
import { readField } from '#src/features/github-source/lib/readField.ts';

const TRUNCATED_MESSAGE =
  'Arbre du dépôt tronqué par GitHub (trop gros). Lancez `npx brutal-graph` en local.';

function blobPaths(entries: unknown[]): string[] {
  return entries.flatMap((entry) => {
    const path = readField(entry, 'path');
    return readField(entry, 'type') === 'blob' && typeof path === 'string' ? [path] : [];
  });
}

export function parseTreePayload(payload: unknown, url: string): Fetched<string[]> {
  const tree = readField(payload, 'tree');
  if (!Array.isArray(tree)) {
    return { error: { code: 'network', message: `Réponse GitHub inattendue (${url}).` } };
  }
  if (readField(payload, 'truncated') === true) {
    return { error: { code: 'truncated', message: TRUNCATED_MESSAGE } };
  }
  return { value: blobPaths(tree) };
}
