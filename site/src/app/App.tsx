import { DocsPage } from '@/features/docs/components/DocsPage.tsx';
import { GraphPage } from '@/features/graph/components/GraphPage.tsx';
import { LandingPage } from '@/features/landing/LandingPage.tsx';
import { SiteLayout } from '@/features/site/SiteLayout.tsx';
import { useHashRoute } from '@/features/site/useHashRoute.ts';

export function App() {
  const { page } = useHashRoute();
  return (
    <SiteLayout>
      {page === 'docs' && <DocsPage />}
      {page === 'graph' && <GraphPage />}
      {page === 'landing' && <LandingPage />}
    </SiteLayout>
  );
}
