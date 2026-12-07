import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const DIST = 'dist';
const PORT = Number(process.argv[2] ?? 4173);
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

async function kindOf(path) {
  try {
    return (await stat(path)).isDirectory() ? 'directory' : 'file';
  } catch {
    return 'missing';
  }
}

async function send(response, status, file) {
  const type = CONTENT_TYPES[extname(file)] ?? 'application/octet-stream';
  response.writeHead(status, { 'content-type': type });
  response.end(await readFile(file));
}

async function handle(request, response) {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);
  const target = join(DIST, normalize(pathname));
  const kind = target.startsWith(DIST) ? await kindOf(target) : 'missing';
  if (kind === 'directory' && !pathname.endsWith('/')) {
    response.writeHead(301, { location: `${url.pathname}/${url.search}` });
    response.end();
  } else if (kind === 'directory' && (await kindOf(join(target, 'index.html'))) === 'file') {
    await send(response, 200, join(target, 'index.html'));
  } else if (kind === 'file') {
    await send(response, 200, target);
  } else {
    await send(response, 404, join(DIST, '404.html'));
  }
}

createServer((request, response) => {
  handle(request, response).catch(() => {
    response.writeHead(500);
    response.end();
  });
}).listen(PORT, () => {
  console.log(`Serving ${DIST} on http://localhost:${PORT}`);
});
