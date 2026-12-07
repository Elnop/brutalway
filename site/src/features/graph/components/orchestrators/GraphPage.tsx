import type { ComponentType, ReactNode } from 'react';
import { GraphScreenPage } from '@/features/graph/components/orchestrators/GraphScreenPage.tsx';
import { useGraphPage } from '@/features/graph/hooks/useGraphPage.ts';
import 'brutal-graph/app.css';
import '@/features/graph/graph-page.css';

type GraphPageProps = {
  layout: ComponentType<{ children: ReactNode }>;
  screenLayout: ComponentType<{ children: ReactNode }>;
};

export function GraphPage({ layout, screenLayout }: GraphPageProps) {
  const page = useGraphPage();
  const Frame = page.screen === 'form' ? layout : screenLayout;
  return (
    <Frame>
      <GraphScreenPage page={page} />
    </Frame>
  );
}
