import type { ComponentType, ReactNode } from 'react';
import { GraphFormPage } from '@/features/graph/components/presenters/GraphFormPage.tsx';
import { GraphScreen } from '@/features/graph/components/presenters/GraphScreen.tsx';
import { useGraphPage } from '@/features/graph/hooks/useGraphPage.ts';
import 'brutal-graph/app.css';
import '@/features/graph/graph-page.css';

type GraphPageProps = {
  layout: ComponentType<{ children: ReactNode }>;
};

export function GraphPage({ layout: Layout }: GraphPageProps) {
  const page = useGraphPage();
  if (page.screen === 'form') {
    return (
      <Layout>
        <GraphFormPage
          initialUrl={page.lastRepository}
          notice={page.fileLost ? 'Load the file again.' : ''}
          onRepository={page.submitRepository}
          onJsonFile={page.submitJsonFile}
        />
      </Layout>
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
