export type PageMeta = {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  jsonLd: object[];
  modifiedAt: string | undefined;
  robots: string | undefined;
};

export type MetaRoute = {
  kind: 'landing' | 'graph' | 'docs';
  urlPath: string;
  canonicalPath?: string;
};

export type MetaPage = {
  title: string;
  markdown: string;
  lastModified: string | undefined;
};
