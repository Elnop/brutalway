import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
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

type BareProps = {
  children: ReactNode;
};

type GraphRouteProps = {
  withLayout: boolean;
  hash: string;
};

function Bare({ children }: BareProps) {
  return <>{children}</>;
}

function GraphRoute({ withLayout, hash }: GraphRouteProps) {
  const Frame = withLayout ? SiteLayout : Bare;
  return (
    <RouteErrorBoundary resetKey={hash} frame={Frame}>
      <Suspense
        fallback={
          <Frame>
            <p className="container" role="status">
              Loading…
            </p>
          </Frame>
        }
      >
        <GraphPage layout={SiteLayout} />
      </Suspense>
    </RouteErrorBoundary>
  );
}

export function App() {
  const { page, hash } = useHashRoute();
  if (page === 'graph-form' || page === 'graph-view') {
    return <GraphRoute withLayout={page === 'graph-form'} hash={hash} />;
  }
  return (
    <SiteLayout>
      {page === 'docs' && <DocsPage />}
      {page === 'landing' && <LandingPage />}
    </SiteLayout>
  );
}
