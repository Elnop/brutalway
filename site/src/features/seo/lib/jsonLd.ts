import { SITE_NAME, LANDING_DESCRIPTION } from '@/features/seo/SeoConfig.ts';
import type { PageMeta } from '@/features/seo/types/PageMetaTypes.ts';
import { REPOSITORY_URL, SITE_URL } from '@/shared/links/LinksConfig.ts';

const SCHEMA_CONTEXT = 'https://schema.org';

function webSite(): object {
  return {
    '@type': 'WebSite',
    url: SITE_URL,
    name: SITE_NAME,
    description: LANDING_DESCRIPTION,
  };
}

export function landingJsonLd(): object[] {
  return [
    { '@context': SCHEMA_CONTEXT, ...webSite() },
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'SoftwareSourceCode',
      name: SITE_NAME,
      description: LANDING_DESCRIPTION,
      codeRepository: REPOSITORY_URL,
      programmingLanguage: 'TypeScript',
    },
  ];
}

export function docJsonLd(
  page: { title: string },
  meta: Pick<PageMeta, 'description' | 'canonicalUrl' | 'modifiedAt'>,
): object[] {
  return [
    {
      '@context': SCHEMA_CONTEXT,
      '@type': 'TechArticle',
      headline: page.title,
      description: meta.description,
      url: meta.canonicalUrl,
      inLanguage: 'en',
      ...(meta.modifiedAt === undefined ? {} : { dateModified: meta.modifiedAt }),
      isPartOf: webSite(),
    },
  ];
}
