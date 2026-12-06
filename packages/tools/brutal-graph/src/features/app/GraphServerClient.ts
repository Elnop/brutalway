import type { ParsedGraph } from '#src/shared/graph-format/GraphTypes.ts';
import { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';

function pathQuery(path: string): string {
  return `?${new URLSearchParams({ path }).toString()}`;
}

const UNREACHABLE =
  'Serveur brutal-graph injoignable : relancez brutal-graph, puis rechargez la page.';

async function serverResponse(url: string): Promise<Response | null> {
  try {
    return await fetch(url);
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

export async function fetchSource(path: string): Promise<string | null> {
  const response = await serverResponse(`/source${pathQuery(path)}`);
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
