import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import { LOOPBACK } from '#src/features/cli/CliConfig.ts';
import { listedPath } from '#src/features/cli/lib/listedPath.ts';
import { listenNear } from '#src/features/cli/lib/listenNear.ts';
import { openInEditor } from '#src/features/cli/lib/openInEditor.ts';
import { readOpenRequest } from '#src/features/cli/lib/readOpenRequest.ts';
import { serveStatic } from '#src/features/cli/lib/serveStatic.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

type ServeOptions = { graph: Graph; fs: SourceFs; uiDir: string; port: number };

type Served = { hosts: string[] };

type ServedGraph = { url: string; close: () => Promise<void> };

type Route = (request: IncomingMessage, response: ServerResponse, url: URL) => Promise<void>;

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

function routesOf(options: ServeOptions, served: Served): Record<string, Route> {
  const body = JSON.stringify(options.graph);
  return {
    '/graph.json': async (_request, response) => {
      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }).end(body);
    },
    '/source': sourceRoute(options),
    '/open': openRoute(options, served),
  };
}

export async function serveGraph(options: ServeOptions): Promise<ServedGraph> {
  const served: Served = { hosts: [] };
  const routes = routesOf(options, served);
  const server = createServer((request, response) => {
    if (!served.hosts.includes(request.headers.host ?? '')) {
      response.writeHead(403).end();
      return;
    }
    const url = new URL(request.url ?? '/', `http://${LOOPBACK}`);
    const route = routes[url.pathname];
    const answer =
      route?.(request, response, url) ?? serveStatic(response, options.uiDir, url.pathname);
    answer.catch(() => response.writeHead(500).end());
  });
  const port = await listenNear(server, options.port);
  served.hosts.push(`${LOOPBACK}:${port}`, `localhost:${port}`);
  return {
    url: `http://${LOOPBACK}:${port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error === undefined ? resolve() : reject(error)));
        server.closeAllConnections();
      }),
  };
}
