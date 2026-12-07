import type { GithubRepoRef } from 'brutal-graph/analyze';
import { GraphInputForm } from '@/features/graph/components/presenters/GraphInputForm.tsx';
import { useHash } from '@/shared/hash/useHash.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';
import '@/features/graph/graph-page.css';

function keepRepositoryInHash(_ref: GithubRepoRef, url: string) {
  window.location.hash = `${GRAPH_ROUTE}?repo=${encodeURIComponent(url)}`;
}

function repoOfHash(hash: string): string {
  return new URLSearchParams(hash.split('?')[1] ?? '').get('repo') ?? '';
}

function ignoreJsonFile() {}

export function GraphPage() {
  const initialUrl = repoOfHash(useHash());
  return (
    <section className="container graph-page">
      <h1>Dependency graph</h1>
      <p>Analyze a public GitHub repository, or open a graph exported as JSON.</p>
      <GraphInputForm
        initialUrl={initialUrl}
        onRepository={keepRepositoryInHash}
        onJsonFile={ignoreJsonFile}
      />
    </section>
  );
}
