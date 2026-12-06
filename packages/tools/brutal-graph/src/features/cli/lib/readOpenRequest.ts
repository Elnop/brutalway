import type { IncomingMessage } from 'node:http';

const MAX_BODY = 64 * 1024;

function isJson(request: IncomingMessage): boolean {
  const type = request.headers['content-type'] ?? '';
  return type.split(';')[0]?.trim().toLowerCase() === 'application/json';
}

function readBody(request: IncomingMessage): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        resolve(null);
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    request.on('error', reject);
  });
}

function pathOf(text: string | null): string | null {
  try {
    const parsed: unknown = JSON.parse(text ?? '');
    const path: unknown =
      typeof parsed === 'object' && parsed !== null && 'path' in parsed ? parsed.path : null;
    return typeof path === 'string' ? path : null;
  } catch {
    return null;
  }
}

export async function readOpenRequest(
  request: IncomingMessage,
  hosts: string[],
): Promise<{ path: string | null } | 'forbidden'> {
  const origins = hosts.map((host) => `http://${host}`);
  if (!origins.includes(request.headers.origin ?? '') || !isJson(request)) {
    return 'forbidden';
  }
  return { path: pathOf(await readBody(request)) };
}
