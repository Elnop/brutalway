import { UNREACHABLE } from '#src/features/app/configs/AppConfig.ts';
import type { ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';

function pathQuery(path: string, revision?: string): string {
  const query = revision === undefined ? { path } : { path, rev: revision };
  return `?${new URLSearchParams(query).toString()}`;
}

export async function serverResponse(url: string, signal?: AbortSignal): Promise<Response | null> {
  try {
    return await fetch(url, signal === undefined ? undefined : { signal });
  } catch {
    return null;
  }
}

export async function fetchGraph(): Promise<ParsedGraph> {
  const response = await serverResponse('/graph.json');
  if (response === null) {
    return { error: UNREACHABLE };
  }
  if (!response.ok) {
    return { error: `Le serveur a répondu ${response.status} pour /graph.json.` };
  }
  return parseGraphJson(await response.text());
}

export async function fetchSource(path: string, revision?: string): Promise<string | null> {
  const response = await serverResponse(`/source${pathQuery(path, revision)}`);
  if (response === null) {
    return UNREACHABLE;
  }
  return response.ok ? response.text().catch(() => UNREACHABLE) : null;
}

export function requestOpen(path: string): void {
  fetch('/open', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path }),
  }).catch(() => undefined);
}
