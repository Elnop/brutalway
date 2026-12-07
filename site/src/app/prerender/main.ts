import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';
import { loadRepositorySite } from '@/app/prerender/content/loadRepositorySite.ts';
import { writeSiteFiles } from '@/app/prerender/outputs/writeSiteFiles.ts';
import { writePages } from '@/app/prerender/render/writePages.ts';
import { listRoutes } from '@/app/prerender/routes/listRoutes.ts';

const content = await loadRepositorySite(process.env['ROADMAP_OFFLINE'] === '1');

const distDirectory = resolve(process.cwd(), 'dist');
const template = await readFile(resolve(distDirectory, 'index.html'), 'utf8');
const routes = listRoutes(content);

await writePages(distDirectory, routes, content, template);
await writeSiteFiles(distDirectory, content, routes);

process.stdout.write(`Prerender: ${String(routes.length)} pages\n`);
