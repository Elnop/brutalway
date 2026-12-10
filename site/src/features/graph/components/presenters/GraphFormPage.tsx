import { BRUTAL_GRAPH_CLI_DOC_ROUTE } from '@/shared/features/links/LinksConfig.ts';
import { GraphInputForm } from '@/features/graph/components/presenters/GraphInputForm.tsx';

type GraphFormPageProps = {
  initialUrl: string;
  notice: string;
  onRepository: (url: string) => void;
  onJsonFile: (file: File) => void;
};

export function GraphFormPage({
  initialUrl,
  notice,
  onRepository,
  onJsonFile,
}: GraphFormPageProps) {
  return (
    <section className="container graph-page">
      <h1>Dependency graph</h1>
      <p>Analyze a public GitHub repository, or open a graph exported as JSON.</p>
      {notice !== '' && (
        <p className="graph-notice" role="status">
          {notice}
        </p>
      )}
      <GraphInputForm initialUrl={initialUrl} onRepository={onRepository} onJsonFile={onJsonFile} />
      <p>
        Private repository? Generate the graph locally with the{' '}
        <a href={BRUTAL_GRAPH_CLI_DOC_ROUTE}>brutal-graph CLI</a> and load the JSON file here.
      </p>
    </section>
  );
}
