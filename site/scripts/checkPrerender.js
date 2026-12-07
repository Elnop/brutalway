import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const REQUIRED_FILES = ['404.html', 'robots.txt', 'llms.txt', 'llms-full.txt', 'sitemap.xml'];
const ROOT_PATTERN = /<div id="root">([\s\S]*)<\/body>/u;

function sitemapPaths() {
  const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(([, loc]) => new URL(loc).pathname);
}

function problemOf(path) {
  const file = join(DIST, decodeURIComponent(path), 'index.html');
  if (!existsSync(file)) return `${path}: ${file} is missing`;
  const root = ROOT_PATTERN.exec(readFileSync(file, 'utf8'));
  const text = root?.[1].replace(/<script[\s\S]*?<\/script>|<[^>]*>/gu, '').trim() ?? '';
  return text === '' ? `${path}: #root has no prerendered text` : undefined;
}

const missing = REQUIRED_FILES.filter((name) => !existsSync(join(DIST, name)));
if (missing.length > 0) {
  console.error(`Missing from ${DIST}: ${missing.join(', ')}`);
  process.exit(1);
}
const paths = sitemapPaths();
const problem = paths.map(problemOf).find((found) => found !== undefined);
if (problem !== undefined) {
  console.error(problem);
  process.exit(1);
}
console.log(`Prerender OK: ${paths.length} pages from sitemap.xml`);
