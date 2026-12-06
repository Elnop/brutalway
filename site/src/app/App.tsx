import { DocsPage } from '@/features/docs/components/DocsPage.tsx';
import { LandingPage } from '@/features/landing/LandingPage.tsx';
import { SiteLayout } from '@/features/site/SiteLayout.tsx';
import { useHashRoute } from '@/features/site/useHashRoute.ts';

export function App() {
  const { isDocs } = useHashRoute();
  return <SiteLayout>{isDocs ? <DocsPage /> : <LandingPage />}</SiteLayout>;
}
