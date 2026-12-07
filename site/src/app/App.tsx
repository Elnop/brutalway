import { lazy, Suspense } from 'react';
import { RouteErrorBoundary } from '@/app/RouteErrorBoundary.tsx';
import { DocsPage } from '@/features/docs/components/DocsPage.tsx';
import { LandingPage } from '@/features/landing/LandingPage.tsx';
import { SiteLayout } from '@/features/site/SiteLayout.tsx';
import { useHashRoute } from '@/features/site/useHashRoute.ts';

const GraphPage = lazy(() =>
  import('@/features/graph/components/GraphPage.tsx').then((module) => ({
    default: module.GraphPage,
  })),
);

export function App() {
  const { page, hash } = useHashRoute();
  return (
    <SiteLayout>
      {page === 'docs' && <DocsPage />}
      {page === 'graph' && (
        <RouteErrorBoundary resetKey={hash}>
          <Suspense
            fallback={
              <p className="container" role="status">
                Loading…
              </p>
            }
          >
            <GraphPage />
          </Suspense>
        </RouteErrorBoundary>
      )}
      {page === 'landing' && <LandingPage />}
    </SiteLayout>
  );
}
