import { readFile } from 'node:fs/promises';
import type { ServerResponse } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { CONTENT_TYPES } from '#src/features/cli/CliConfig.ts';

function decoded(pathname: string): string | null {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return null;
  }
}

function staticFile(uiDir: string, pathname: string): string | null {
  const root = resolve(uiDir);
  const relative = pathname === '/' ? 'index.html' : decoded(pathname)?.slice(1);
  if (relative === undefined) {
    return null;
  }
  const file = resolve(root, relative);
  return file.startsWith(`${root}${sep}`) ? file : null;
}

export async function serveStatic(
  response: ServerResponse,
  uiDir: string,
  pathname: string,
): Promise<void> {
  const file = staticFile(uiDir, pathname);
  const body = file === null ? null : await readFile(file).catch(() => null);
  if (file === null || body === null) {
    response.writeHead(404).end();
    return;
  }
  const type = CONTENT_TYPES[extname(file)] ?? 'application/octet-stream';
  response.writeHead(200, { 'content-type': type }).end(body);
}
