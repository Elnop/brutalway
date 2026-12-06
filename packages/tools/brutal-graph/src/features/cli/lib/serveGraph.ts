import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { LOOPBACK } from '#src/features/cli/CliConfig.ts';
import type { ServeOptions, Served, Site } from '#src/features/cli/CliTypes.ts';
import { routesOf } from '#src/features/cli/lib/routesOf.ts';
import { listenNear } from '#src/features/cli/lib/listenNear.ts';
import { serveStatic } from '#src/features/cli/lib/serveStatic.ts';

type ServedGraph = { url: string; close: () => Promise<void> };

function targetOf(request: IncomingMessage): URL | null {
  try {
    return new URL(request.url ?? '/', `http://${LOOPBACK}`);
  } catch {
    return null;
  }
}

async function answer(
  request: IncomingMessage,
  response: ServerResponse,
  site: Site,
): Promise<void> {
  response.setHeader('x-content-type-options', 'nosniff');
  response.setHeader('cross-origin-resource-policy', 'same-origin');
  if (!site.served.hosts.includes(request.headers.host ?? '')) {
    response.writeHead(403).end();
    return;
  }
  const url = targetOf(request);
  if (url === null) {
    response.writeHead(400).end();
    return;
  }
  const route = site.routes[url.pathname];
  await (route?.(request, response, url) ?? serveStatic(response, site.uiDir, url.pathname));
}

export async function serveGraph(options: ServeOptions): Promise<ServedGraph> {
  const served: Served = { hosts: [] };
  const site: Site = { served, routes: routesOf(options, served), uiDir: options.uiDir };
  const server = createServer((request, response) => {
    answer(request, response, site).catch(() => {
      if (!response.headersSent) {
        response.writeHead(500);
      }
      response.end();
    });
  });
  server.on('clientError', (_error, socket) => {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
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
