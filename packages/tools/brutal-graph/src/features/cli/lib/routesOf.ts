import { join } from 'node:path';
import type { Route, ServeOptions, Served } from '#src/features/cli/CliTypes.ts';
import { listedPath } from '#src/features/cli/lib/listedPath.ts';
import { openInEditor } from '#src/features/cli/lib/openInEditor.ts';
import { readOpenRequest } from '#src/features/cli/lib/readOpenRequest.ts';

function sourceRoute({ graph, fs }: ServeOptions): Route {
  return async (_request, response, url) => {
    const path = listedPath(graph, url.searchParams.get('path'));
    const text = path === null ? null : await fs.read(path);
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

function sameOriginOnly(route: Route): Route {
  return async (request, response, url) => {
    const site = request.headers['sec-fetch-site'];
    if (site !== undefined && site !== 'same-origin' && site !== 'none') {
      response.writeHead(403).end();
      return;
    }
    await route(request, response, url);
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
  };
}
