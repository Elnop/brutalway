import type { SitemapEntry } from '@/features/seo/types/LlmsTypes.ts';
import { SITE_URL } from '@/shared/features/links/LinksConfig.ts';

const XML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

function escapeXml(text: string): string {
  return text.replaceAll(/[&<>"']/gu, (character) => XML_ESCAPES[character] ?? character);
}

function urlElement(entry: SitemapEntry): string {
  const lastModified =
    entry.lastModified === undefined ? '' : `<lastmod>${escapeXml(entry.lastModified)}</lastmod>`;
  return `<url><loc>${escapeXml(`${SITE_URL}${entry.urlPath}`)}</loc>${lastModified}</url>`;
}

const URLSET_OPEN = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

export function sitemapXml(entries: SitemapEntry[]): string {
  const urls = entries.map((entry) => `  ${urlElement(entry)}\n`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n${URLSET_OPEN}\n${urls}</urlset>\n`;
}
