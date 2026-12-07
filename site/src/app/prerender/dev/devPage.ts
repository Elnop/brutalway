import { loadRepositorySite } from '@/app/prerender/content/loadRepositorySite.ts';
import { devPageHtml } from '@/app/prerender/dev/devPageHtml.ts';

const content = loadRepositorySite(true);

export async function devPage(template: string, pathname: string): Promise<string | undefined> {
  return devPageHtml(await content, template, pathname);
}
