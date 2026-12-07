import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';

type RepositoryTarget = {
  hash: string;
  retry: boolean;
};

export function repositoryTarget(currentHash: string, url: string): RepositoryTarget {
  const hash = `${GRAPH_ROUTE}?repo=${encodeURIComponent(url)}`;
  return { hash, retry: hash === currentHash };
}
