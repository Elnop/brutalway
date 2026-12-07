import {
  GRAPH_DESCRIPTION,
  GRAPH_TITLE,
  LANDING_DESCRIPTION,
  SITE_NAME,
} from '@/features/seo/SeoConfig.ts';
import { firstParagraph } from '@/features/seo/lib/firstParagraph.ts';
import { docJsonLd, landingJsonLd } from '@/features/seo/lib/jsonLd.ts';
import type { MetaPage, MetaRoute, PageMeta } from '@/features/seo/types/PageMetaTypes.ts';
import { GRAPH_ROUTE, SITE_URL } from '@/shared/links/LinksConfig.ts';

const NO_DATES = { modifiedAt: undefined, robots: undefined };

function docsTitle(route: MetaRoute, page: MetaPage, sourceLabel: string): string {
  const segments = [...new Set([page.title, sourceLabel, SITE_NAME])];
  if (segments.length > 1) return segments.join(' · ');
  const fileName = decodeURIComponent(route.urlPath.split('/').filter(Boolean).at(-1) ?? '');
  return `${fileName} · ${SITE_NAME}`;
}

function docsMeta(route: MetaRoute, page: MetaPage, sourceLabel: string): PageMeta {
  const base = {
    title: docsTitle(route, page, sourceLabel),
    description: firstParagraph(page.markdown, LANDING_DESCRIPTION),
    canonicalUrl: `${SITE_URL}${route.canonicalPath ?? route.urlPath}`,
    modifiedAt: page.lastModified,
  };
  return {
    ...base,
    ogType: 'article',
    robots: undefined,
    jsonLd: docJsonLd(page, base),
  };
}

function graphMeta(): PageMeta {
  return {
    ...NO_DATES,
    title: GRAPH_TITLE,
    description: GRAPH_DESCRIPTION,
    canonicalUrl: `${SITE_URL}${GRAPH_ROUTE}`,
    ogType: 'website',
    jsonLd: [],
  };
}

function landingMeta(): PageMeta {
  return {
    ...NO_DATES,
    title: SITE_NAME,
    description: LANDING_DESCRIPTION,
    canonicalUrl: `${SITE_URL}/`,
    ogType: 'website',
    jsonLd: landingJsonLd(),
  };
}

export function pageMeta(
  route: MetaRoute,
  page: MetaPage | undefined,
  sourceLabel: string | undefined,
): PageMeta {
  if (route.kind === 'graph') return graphMeta();
  if (route.kind === 'landing') return landingMeta();
  if (page === undefined || sourceLabel === undefined) {
    throw new Error(`No content for ${route.urlPath}`);
  }
  return docsMeta(route, page, sourceLabel);
}
