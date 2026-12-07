import { join } from 'node:path';
import type { Route, ServeOptions, Served } from '#src/features/cli/CliTypes.ts';
import { listedPath } from '#src/features/cli/lib/listedPath.ts';
import { comparisonRoutes } from '#src/features/cli/lib/comparisonRoutes.ts';
import { openInEditor } from '#src/features/cli/lib/openInEditor.ts';
import { readOpenRequest } from '#src/features/cli/lib/readOpenRequest.ts';
import { revisionSource } from '#src/features/cli/lib/revisionSource.ts';
import { sameOriginOnly } from '#src/features/cli/lib/sameOriginOnly.ts';

async function sourceText(options: ServeOptions, url: URL): Promise<string | null> {
  const rev = url.searchParams.get('rev');
  const requested = url.searchParams.get('path');
  if (rev !== null) {
    return options.comparison === undefined
      ? null
      : revisionSource(options.comparison, rev, requested);
  }
  const path = listedPath(options.graph, requested);
  return path === null ? null : options.fs.read(path);
}

function sourceRoute(options: ServeOptions): Route {
  return async (_request, response, url) => {
    const text = await sourceText(options, url);
    if (text === null) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end(text);
  };
}

function openRoute({ graph, fs }: ServeOptions, served: Served): Route {
  return async (request, response) => {
    if (request.method !== 'POST') {
      response.writeHead(405, { allow: 'POST' }).end();
      return;
    }
    const asked = await readOpenRequest(request, served.hosts);
    if (asked === 'forbidden') {
      response.writeHead(403).end();
      return;
    }
    const path = listedPath(graph, asked.path);
    if (path !== null) {
      openInEditor(join(fs.root, path));
    }
    response.writeHead(path === null ? 404 : 204).end();
  };
}

export function routesOf(options: ServeOptions, served: Served): Record<string, Route> {
  const body = JSON.stringify(options.graph);
  return {
    '/graph.json': sameOriginOnly(async (_request, response) => {
      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }).end(body);
    }),
    '/source': sameOriginOnly(sourceRoute(options)),
    '/open': openRoute(options, served),
    ...comparisonRoutes(options.comparison),
  };
}
