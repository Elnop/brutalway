import { lazy, Suspense } from 'react';
import { RouteErrorBoundary } from '@/app/RouteErrorBoundary.tsx';
import { DocsPage } from '@/features/docs/components/DocsPage.tsx';
import { LandingPage } from '@/features/landing/LandingPage.tsx';
import { SiteLayout } from '@/features/site/orchestrators/SiteLayout.tsx';
import { SiteScreenLayout } from '@/features/site/orchestrators/SiteScreenLayout.tsx';
import { NotFoundPage } from '@/features/site/NotFoundPage.tsx';
import { useSitePage } from '@/features/site/hooks/useSitePage.ts';

const GraphPage = lazy(() =>
  import('@/features/graph/components/orchestrators/GraphPage.tsx').then((module) => ({
    default: module.GraphPage,
  })),
);

type GraphRouteProps = {
  withLayout: boolean;
  resetKey: string;
};

function GraphRoute({ withLayout, resetKey }: GraphRouteProps) {
  const Frame = withLayout ? SiteLayout : SiteScreenLayout;
  return (
    <RouteErrorBoundary resetKey={resetKey} frame={Frame}>
      <Suspense
        fallback={
          <Frame>
            <p className="container" role="status">
              Loading…
            </p>
          </Frame>
        }
      >
        <GraphPage layout={SiteLayout} screenLayout={SiteScreenLayout} />
      </Suspense>
    </RouteErrorBoundary>
  );
}

export function App() {
  const { page, resetKey } = useSitePage();
  if (page === 'graph-form' || page === 'graph-view') {
    return <GraphRoute withLayout={page === 'graph-form'} resetKey={resetKey} />;
  }
  return (
    <SiteLayout>
      {page === 'docs' && <DocsPage />}
      {page === 'not-found' && <NotFoundPage />}
      {page === 'landing' && <LandingPage />}
    </SiteLayout>
  );
}
