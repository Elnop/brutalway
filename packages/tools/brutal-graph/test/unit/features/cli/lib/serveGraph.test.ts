import assert from 'node:assert/strict';
import { request } from 'node:http';
import type { IncomingHttpHeaders } from 'node:http';
import { connect, createServer } from 'node:net';
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { serveGraph } from '#src/features/cli/lib/serveGraph.ts';
import { isPortTaken } from '#test/support/lib/isPortTaken.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

type Reply = {
  status: number;
  body: string;
  type: string | undefined;
  headers: IncomingHttpHeaders;
};

type Call = { method?: string; host?: string; headers?: Record<string, string>; body?: string };

const SOURCES = { 'src/a.ts': 'export const a = 1;\n', 'my dir/b.ts': 'import "../src/a.ts";\n' };
const graph = syntheticGraph(Object.keys(SOURCES), [['my dir/b.ts', 'src/a.ts']]);

let folder = '';
let uiDir = '';
let server: Awaited<ReturnType<typeof serveGraph>> | null = null;

function call(url: string, path: string, options: Call = {}): Promise<Reply> {
  const target = new URL(path, url);
  return new Promise((resolve, reject) => {
    const outgoing = request(
      target,
      {
        method: options.method ?? 'GET',
        headers: { host: options.host ?? target.host, ...options.headers },
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk: Buffer) => chunks.push(chunk));
        response.on('end', () =>
          resolve({
            status: response.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8'),
            type: response.headers['content-type'],
            headers: response.headers,
          }),
        );
      },
    );
    outgoing.on('error', reject);
    outgoing.end(options.body);
  });
}

function rawCall(url: string, target: string): Promise<string> {
  const { hostname, port, host } = new URL(url);
  return new Promise((resolve, reject) => {
    const socket = connect(Number(port), hostname, () => {
      socket.end(`GET ${target} HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n\r\n`);
    });
    const chunks: Buffer[] = [];
    socket.on('data', (chunk: Buffer) => chunks.push(chunk));
    socket.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    socket.on('error', reject);
  });
}

function openCall(url: string, path: string, headers: Record<string, string> = {}): Promise<Reply> {
  return call(url, '/open', {
    method: 'POST',
    headers: { origin: url, 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ path }),
  });
}

async function start(port = 0): Promise<string> {
  server = await serveGraph({ graph, fs: stubSourceFs(SOURCES, folder), uiDir, port });
  return server.url;
}

async function waitForFile(path: string): Promise<string> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const text = await readFile(path, 'utf8').catch(() => null);
    if (text !== null && text.endsWith('\n')) {
      return text;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`${path} never appeared`);
}

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'brutal-graph-serve-'));
  uiDir = join(folder, 'ui');
  await mkdir(join(uiDir, 'assets'), { recursive: true });
  await writeFile(join(uiDir, 'index.html'), '<!doctype html><title>graph</title>');
  await writeFile(join(uiDir, 'assets', 'main.js'), 'console.log(1);');
  await writeFile(join(folder, 'secret.txt'), 'secret');
});

afterEach(async () => {
  await server?.close();
  server = null;
});

after(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('serveGraph', () => {
  it('serveGraph serves graph.json and refuses a source path outside the graph', async () => {
    const url = await start();
    const json = await call(url, '/graph.json');
    assert.equal(json.status, 200);
    assert.match(json.type ?? '', /application\/json/u);
    assert.deepEqual(JSON.parse(json.body), graph);
    assert.equal((await call(url, '/source?path=../../etc/passwd')).status, 404);
    assert.equal((await call(url, '/source?path=secret.txt')).status, 404);
    assert.equal((await call(url, '/source')).status, 404);
  });

  it('serves a source listed in the graph', async () => {
    const url = await start();
    const reply = await call(url, `/source?path=${encodeURIComponent('my dir/b.ts')}`);
    assert.equal(reply.status, 200);
    assert.equal(reply.body, SOURCES['my dir/b.ts']);
  });

  it('listens on 127.0.0.1 and prints that address', async () => {
    const url = await start();
    assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/u);
  });

  it('serves the ui folder with its index at the root', async () => {
    const url = await start();
    const index = await call(url, '/');
    assert.equal(index.status, 200);
    assert.match(index.type ?? '', /text\/html/u);
    assert.match(index.body, /<title>graph<\/title>/u);
    const script = await call(url, '/assets/main.js');
    assert.equal(script.status, 200);
    assert.match(script.type ?? '', /javascript/u);
    assert.equal((await call(url, '/missing.js')).status, 404);
  });

  it('refuses a static path that leaves the ui folder', async () => {
    const url = await start();
    assert.equal((await call(url, '/..%2fsecret.txt')).status, 404);
    assert.equal((await call(url, '/%2e%2e/secret.txt')).status, 404);
  });

  it('rejects a Host other than localhost or 127.0.0.1 on the bound port', async () => {
    const url = await start();
    const { port } = new URL(url);
    assert.equal((await call(url, '/graph.json', { host: `evil.test:${port}` })).status, 403);
    assert.equal((await call(url, '/graph.json', { host: '127.0.0.1:1' })).status, 403);
    assert.equal((await call(url, '/graph.json', { host: `localhost:${port}` })).status, 200);
  });

  it('answers /open on POST only', async () => {
    const url = await start();
    assert.equal((await call(url, '/open')).status, 405);
    assert.equal((await openCall(url, '../secret.txt')).status, 404);
  });

  it('refuses an /open POST without the served Origin', async () => {
    const url = await start();
    const body = JSON.stringify({ path: 'src/a.ts' });
    const headers = { 'content-type': 'application/json' };
    assert.equal((await call(url, '/open', { method: 'POST', headers, body })).status, 403);
    const foreign = { ...headers, origin: 'http://evil.test' };
    assert.equal(
      (await call(url, '/open', { method: 'POST', headers: foreign, body })).status,
      403,
    );
  });

  it('accepts an /open POST from the localhost origin of the same port', async () => {
    const url = await start();
    const local = `http://localhost:${new URL(url).port}`;
    assert.equal((await openCall(url, 'src/missing.ts', { origin: local })).status, 404);
    assert.equal(
      (await openCall(url, 'src/missing.ts', { origin: 'http://localhost:1' })).status,
      403,
    );
  });

  it('sends nosniff and a same-origin resource policy on every response', async () => {
    const url = await start();
    const { port } = new URL(url);
    const replies = [
      await call(url, '/graph.json'),
      await call(url, '/source?path=src/a.ts'),
      await call(url, '/source?path=nope.ts'),
      await call(url, '/'),
      await call(url, '/missing.js'),
      await call(url, '/open'),
      await call(url, '/graph.json', { host: `evil.test:${port}` }),
    ];
    for (const reply of replies) {
      assert.equal(reply.headers['x-content-type-options'], 'nosniff');
      assert.equal(reply.headers['cross-origin-resource-policy'], 'same-origin');
    }
  });

  it('refuses a cross-site fetch of a source or of the graph', async () => {
    const url = await start();
    for (const path of ['/source?path=src/a.ts', '/graph.json']) {
      const cross = await call(url, path, { headers: { 'sec-fetch-site': 'cross-site' } });
      assert.equal(cross.status, 403);
      const sameSite = await call(url, path, { headers: { 'sec-fetch-site': 'same-site' } });
      assert.equal(sameSite.status, 403);
      const own = await call(url, path, { headers: { 'sec-fetch-site': 'same-origin' } });
      assert.equal(own.status, 200);
      const typed = await call(url, path, { headers: { 'sec-fetch-site': 'none' } });
      assert.equal(typed.status, 200);
    }
    const source = await call(url, '/source?path=src/a.ts');
    assert.equal(source.type, 'text/plain; charset=utf-8');
  });

  it('answers 400 to a malformed request target and keeps serving', async () => {
    const url = await start();
    const reply = await rawCall(url, 'http://[');
    assert.match(reply, /^HTTP\/1\.1 400 /u);
    assert.doesNotMatch(reply, new RegExp(folder.replaceAll('/', '\\/'), 'u'));
    assert.doesNotMatch(reply, /\/home\/|node:internal/u);
    assert.equal((await call(url, '/graph.json')).status, 200);
  });

  it('refuses an /open POST that is not JSON', async () => {
    const url = await start();
    assert.equal((await openCall(url, 'src/a.ts', { 'content-type': 'text/plain' })).status, 403);
  });

  it('opens a listed file in VISUAL with its absolute path as one argument', async () => {
    const record = join(folder, 'opened.txt');
    const editor = join(folder, 'editor.sh');
    await writeFile(editor, `#!/bin/sh\nprintf '%s\\n' "$#" "$1" > '${record}'\n`);
    await chmod(editor, 0o755);
    const previous = process.env['VISUAL'];
    process.env['VISUAL'] = editor;
    try {
      const url = await start();
      assert.equal((await openCall(url, 'my dir/b.ts')).status, 204);
      assert.equal(await waitForFile(record), `1\n${join(folder, 'my dir/b.ts')}\n`);
    } finally {
      if (previous === undefined) {
        delete process.env['VISUAL'];
      } else {
        process.env['VISUAL'] = previous;
      }
    }
  });

  it('tries the next port when the asked one is taken', async () => {
    const blocker = createServer();
    await new Promise<void>((resolve) => blocker.listen(0, '127.0.0.1', resolve));
    const address = blocker.address();
    assert.ok(address !== null && typeof address === 'object');
    try {
      const asked = address.port;
      const url = await start(asked);
      const bound = Number(new URL(url).port);
      assert.ok(bound > asked && bound <= asked + 10);
      for (let skipped = asked + 1; skipped < bound; skipped += 1) {
        assert.equal(await isPortTaken(skipped), true);
      }
    } finally {
      await new Promise((resolve) => blocker.close(resolve));
    }
  });
});
