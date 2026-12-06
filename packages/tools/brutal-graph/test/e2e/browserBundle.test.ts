import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import { build } from 'vite';

const PACKAGE_ROOT = join(import.meta.dirname, '..', '..');
const ANALYZE_ENTRY = join(PACKAGE_ROOT, 'dist', 'analyze.js');

const PAGE_SCRIPT = `
import { analyzeRepo, memorySourceFs } from ${JSON.stringify(ANALYZE_ENTRY)};
const fs = memorySourceFs('demo', {
  'a.ts': "import './b'; const c = require('./c');",
  'b.ts': 'export const b = 1;',
  'c.js': 'module.exports = 1;',
});
analyzeRepo(fs, { label: 'demo', toolVersion: '0' }).then(
  (graph) => {
    globalThis.analyzed = graph.edges.map(
      (edge) => graph.files[edge.from].path + '>' + graph.files[edge.to].path + ':' + edge.kind,
    );
  },
  (error) => { globalThis.analyzed = String(error); },
);
`;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
};

let folder = '';
let outDir = '';
let server: Server | null = null;

async function bundledFiles(): Promise<string[]> {
  const entries = await readdir(outDir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.js'))
    .map((entry) => join(entry.parentPath, entry.name));
}

function serveFolder(root: string): Promise<Server> {
  const staticServer = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    const file = join(root, path === '/' ? 'index.html' : path);
    readFile(file).then(
      (body) => {
        response.writeHead(200, {
          'content-type': MIME_TYPES[extname(file)] ?? 'application/octet-stream',
        });
        response.end(body);
      },
      () => {
        response.writeHead(404);
        response.end();
      },
    );
  });
  return new Promise((resolve) => staticServer.listen(0, '127.0.0.1', () => resolve(staticServer)));
}

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'brutal-graph-bundle-'));
  outDir = join(folder, 'out');
  await writeFile(join(folder, 'main.js'), PAGE_SCRIPT);
  await writeFile(
    join(folder, 'index.html'),
    '<!doctype html><html><body><script type="module" src="./main.js"></script></body></html>',
  );
});

after(async () => {
  await new Promise((done) => {
    if (server === null) {
      done(null);
      return;
    }
    server.close(done);
  });
  await rm(folder, { recursive: true, force: true });
});

describe('./analyze in a browser bundle', () => {
  it('bundles with the browser condition without error', async () => {
    await build({
      root: folder,
      logLevel: 'silent',
      configFile: false,
      resolve: { conditions: ['browser'] },
      build: { outDir, target: 'esnext', emptyOutDir: true },
    });
    assert.ok((await bundledFiles()).length > 0);
  });

  it('keeps every node: import out of the bundle', async () => {
    const sources = await Promise.all((await bundledFiles()).map((file) => readFile(file, 'utf8')));
    for (const source of sources) {
      assert.doesNotMatch(source, /["']node:[a-z_/]+["']/u);
    }
  });

  it('analyzes a memory repository in Chromium without cross-origin isolation', async () => {
    server = await serveFolder(outDir);
    const address = server.address();
    assert.ok(address !== null && typeof address === 'object');
    const { port } = address;
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.goto(`http://127.0.0.1:${port}/`);
      await page.waitForFunction(() => 'analyzed' in globalThis, undefined, { timeout: 30_000 });
      const edges = await page.evaluate(() => Reflect.get(globalThis, 'analyzed') as unknown);
      assert.deepEqual(edges, ['a.ts>b.ts:static', 'a.ts>c.js:require']);
    } finally {
      await browser.close();
    }
  });
});
