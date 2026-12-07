import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@/app/globals.css';
import { App } from '@/app/App.tsx';
import { parsePageData } from '@/features/docs/lib/parsePageData.ts';
import { LocationProvider } from '@/shared/location/LocationProvider.tsx';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const docs = parsePageData(document.getElementById('page-data')?.textContent ?? null);

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <LocationProvider serverPathname={window.location.pathname}>
      <QueryClientProvider client={queryClient}>
        <App docs={docs} />
      </QueryClientProvider>
    </LocationProvider>
  </StrictMode>,
);
