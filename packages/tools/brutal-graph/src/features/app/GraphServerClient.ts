import type { ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';

function pathQuery(path: string): string {
  return `?${new URLSearchParams({ path }).toString()}`;
}

export async function fetchGraph(): Promise<ParsedGraph> {
  const response = await fetch('/graph.json');
  if (!response.ok) {
    return { error: `The server answered ${response.status} for /graph.json.` };
  }
  return parseGraphJson(await response.text());
}

export async function fetchSource(path: string): Promise<string | null> {
  const response = await fetch(`/source${pathQuery(path)}`);
  return response.ok ? response.text() : null;
}

export function openSourceUrl(path: string): string {
  return `/open${pathQuery(path)}`;
}

export function requestOpen(path: string): void {
  fetch(openSourceUrl(path), { method: 'POST' }).catch(() => undefined);
}
