import { readFileSync } from 'node:fs';
import { STATUS_PROJECT } from './IssueStatusConfig.ts';

const QUERIES = new URL('queries/', import.meta.url);

function readQuery(name: string): string {
  return readFileSync(new URL(`${name}.graphql`, QUERIES), 'utf8').replaceAll(
    '{{statusField}}',
    STATUS_PROJECT.field,
  );
}

export function loadQuery(name: string, fragments: string[] = []): string {
  return [name, ...fragments].map(readQuery).join('\n');
}
