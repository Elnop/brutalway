import { OG_IMAGE_PATH, SITE_NAME } from '@/features/seo/SeoConfig.ts';
import type { PageMeta } from '@/features/seo/types/PageMetaTypes.ts';
import { SITE_URL } from '@/shared/links/LinksConfig.ts';

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replaceAll(/[&<>"']/gu, (character) => HTML_ESCAPES[character] ?? character);
}

function jsonLdScript(entry: object): string {
  const json = JSON.stringify(entry).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function property(name: string, content: string): string {
  return `<meta property="${name}" content="${escapeHtml(content)}" />`;
}

function named(name: string, content: string): string {
  return `<meta name="${name}" content="${escapeHtml(content)}" />`;
}

export function renderHead(meta: PageMeta): string {
  const image = `${SITE_URL}${OG_IMAGE_PATH}`;
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    named('description', meta.description),
    `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
    property('og:title', meta.title),
    property('og:description', meta.description),
    property('og:type', meta.ogType),
    property('og:url', meta.canonicalUrl),
    property('og:image', image),
    property('og:site_name', SITE_NAME),
    named('twitter:card', 'summary_large_image'),
    named('twitter:title', meta.title),
    named('twitter:description', meta.description),
    named('twitter:image', image),
    ...(meta.robots === undefined ? [] : [named('robots', meta.robots)]),
    ...meta.jsonLd.map(jsonLdScript),
  ];
  return lines.join('\n    ');
}
