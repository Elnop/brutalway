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
    </section>
  );
}
