export type SiteRoute = {
  urlPath: string;
  kind: 'landing' | 'graph' | 'docs';
  sourceKey?: string;
  docPath?: string;
  canonicalPath?: string;
};
