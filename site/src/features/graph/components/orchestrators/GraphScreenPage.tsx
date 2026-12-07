import { GraphFormPage } from '@/features/graph/components/presenters/GraphFormPage.tsx';
import { GraphScreen } from '@/features/graph/components/presenters/GraphScreen.tsx';
import type { useGraphPage } from '@/features/graph/hooks/useGraphPage.ts';

type GraphScreenPageProps = {
  page: ReturnType<typeof useGraphPage>;
};

export function GraphScreenPage({ page }: GraphScreenPageProps) {
  if (page.screen === 'form') {
    return (
      <GraphFormPage
        initialUrl={page.lastRepository}
        notice={page.fileLost ? 'Load the file again.' : ''}
        onRepository={page.submitRepository}
        onJsonFile={page.submitJsonFile}
      />
    );
  }
  return (
    <GraphScreen
      screen={page.screen}
      repository={page.repository}
      fileName={page.fileName}
      analysis={page.analysis}
      viewKey={page.viewKey}
      onRetry={page.retryable ? page.retry : null}
    />
  );
}
