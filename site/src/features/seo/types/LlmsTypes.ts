import type { LLMS_SECTIONS } from '@/features/seo/SeoConfig.ts';

export type LlmsSection = (typeof LLMS_SECTIONS)[number];

export type LlmsPage = {
  section: LlmsSection;
  urlPath: string;
  title: string;
  description: string;
  markdown: string;
};

export type SitemapEntry = {
  urlPath: string;
  lastModified: string | undefined;
};
