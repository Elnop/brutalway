import { GraphError } from '@/features/graph/components/presenters/GraphError.tsx';
import { GraphInputForm } from '@/features/graph/components/presenters/GraphInputForm.tsx';
import { GraphResult } from '@/features/graph/components/presenters/GraphResult.tsx';
import { useGraphPage } from '@/features/graph/hooks/useGraphPage.ts';
import 'brutal-graph/app.css';
import '@/features/graph/graph-page.css';

export function GraphPage() {
  const { source, view, submitRepository, submitJsonFile } = useGraphPage();
  return (
    <section className="container graph-page">
      <h1>Dependency graph</h1>
      <p>Analyze a public GitHub repository, or open a graph exported as JSON.</p>
      <GraphInputForm
        key={source.repository}
        initialUrl={source.repository}
        onRepository={submitRepository}
        onJsonFile={submitJsonFile}
      />
      {source.input?.kind === 'error' && (
        <GraphError message={source.input.message} cliHint={false} />
      )}
      <GraphResult analysis={view.analysis} viewKey={view.viewKey} />
    </section>
  );
}
