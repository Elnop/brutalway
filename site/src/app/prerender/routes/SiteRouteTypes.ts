export type SiteRoute = {
  urlPath: string;
  kind: 'landing' | 'graph' | 'docs';
  sourceKey?: string;
  path?: string;
};
