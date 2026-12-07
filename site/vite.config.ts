import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin, ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

type DevPageModule = {
  devPage: (template: string, pathname: string) => Promise<string | undefined>;
};

function isDevPageModule(module: Record<string, unknown>): module is DevPageModule {
  return typeof module['devPage'] === 'function';
}

async function renderDevPage(server: ViteDevServer, url: string): Promise<string | undefined> {
  const module = await server.ssrLoadModule('/src/app/prerender/dev/devPage.ts');
  if (!isDevPageModule(module)) throw new Error('devPage.ts does not export devPage.');
  const template = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const page = await module.devPage(template, new URL(url, 'http://localhost').pathname);
  return page === undefined ? undefined : server.transformIndexHtml(url, page);
}

function devDocsPages(): Plugin {
  return {
    name: 'brutalway-dev-docs-pages',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const wantsHtml = (request.headers.accept ?? '').includes('text/html');
        if (request.method !== 'GET' || !wantsHtml) {
          next();
          return;
        }
        renderDevPage(server, request.url ?? '/')
          .then((page) => {
            if (page === undefined) {
              next();
              return;
            }
            response.setHeader('Content-Type', 'text/html');
            response.end(page);
          })
          .catch(next);
      });
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), devDocsPages()],
  resolve: {
    alias: [{ find: /^@\//u, replacement: fileURLToPath(new URL('./src/', import.meta.url)) }],
  },
  optimizeDeps: {
    exclude: ['oxc-parser', '@oxc-parser/binding-wasm32-wasip1'],
  },
  build: { target: 'es2022' },
});
