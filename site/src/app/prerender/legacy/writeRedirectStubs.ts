import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { SiteContent } from '@/app/prerender/content/ContentTypes.ts';
import { redirectStubs } from '@/app/prerender/legacy/redirectStubs.ts';
import type { SiteRoute } from '@/app/prerender/routes/SiteRouteTypes.ts';

export async function writeRedirectStubs(
  distDirectory: string,
  content: SiteContent,
  routes: SiteRoute[],
): Promise<void> {
  await Promise.all(
    redirectStubs(content, routes).map(async ({ urlPath, html }) => {
      const file = join(distDirectory, decodeURIComponent(urlPath), 'index.html');
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, html);
    }),
  );
}
