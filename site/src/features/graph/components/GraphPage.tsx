import { useMemo } from 'react';
import type { GithubRepoRef } from 'brutal-graph/analyze';
import { GraphError } from '@/features/graph/components/presenters/GraphError.tsx';
import { GraphInputForm } from '@/features/graph/components/presenters/GraphInputForm.tsx';
import { GraphResult } from '@/features/graph/components/presenters/GraphResult.tsx';
import { useGithubAnalysis } from '@/features/graph/useGithubAnalysis.ts';
import { graphInput } from '@/features/graph/lib/graphInput.ts';
import { repoOfHash } from '@/features/graph/lib/repoOfHash.ts';
import { useHash } from '@/shared/hash/useHash.ts';
import { GRAPH_ROUTE } from '@/shared/links/LinksConfig.ts';
import 'brutal-graph/app.css';
import '@/features/graph/graph-page.css';

function keepRepositoryInHash(_ref: GithubRepoRef, url: string) {
  window.location.hash = `${GRAPH_ROUTE}?repo=${encodeURIComponent(url)}`;
}

function ignoreJsonFile() {}

export function GraphPage() {
  const repository = repoOfHash(useHash());
  const input = useMemo(() => (repository === '' ? null : graphInput(repository)), [repository]);
  const ref = input?.kind === 'github' ? input.ref : null;
  const analysis = useGithubAnalysis(ref);
  return (
    <section className="container graph-page">
      <h1>Dependency graph</h1>
      <p>Analyze a public GitHub repository, or open a graph exported as JSON.</p>
      <GraphInputForm
        key={repository}
        initialUrl={repository}
        onRepository={keepRepositoryInHash}
        onJsonFile={ignoreJsonFile}
      />
      {input?.kind === 'error' && <GraphError message={input.message} cliHint={false} />}
      <GraphResult analysis={analysis} />
    </section>
  );
}
