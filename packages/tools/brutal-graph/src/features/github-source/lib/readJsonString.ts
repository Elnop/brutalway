import type { Fetched } from '#src/features/github-source/GithubSourceTypes.ts';
import { readField } from '#src/features/github-source/lib/readField.ts';

export function readJsonString(payload: unknown, field: string, url: string): Fetched<string> {
  const value = readField(payload, field);
  if (typeof value === 'string') {
    return { value };
  }
  return { error: { code: 'network', message: `Réponse GitHub inattendue (${url}).` } };
}
