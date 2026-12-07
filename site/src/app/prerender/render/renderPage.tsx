import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { prerender } from 'react-dom/static';
import { App } from '@/app/App.tsx';
import type { DocsPageData } from '@/features/docs/DocsTypes.ts';
import { ServerLocationProvider } from '@/features/seo/ServerLocationProvider.tsx';

type PageInput = {
  pathname: string;
  docs: DocsPageData | undefined;
};

export async function renderPage({ pathname, docs }: PageInput): Promise<string> {
  const failures: unknown[] = [];
  const { prelude } = await prerender(
    <ServerLocationProvider pathname={pathname}>
      <QueryClientProvider client={new QueryClient()}>
        <App docs={docs} />
      </QueryClientProvider>
    </ServerLocationProvider>,
    {
      onError: (error) => {
        failures.push(error);
      },
    },
  );
  const [failure] = failures;
  if (failure !== undefined) {
    throw new Error(`Rendering ${pathname} failed.`, { cause: failure });
  }
  return new Response(prelude).text();
}
