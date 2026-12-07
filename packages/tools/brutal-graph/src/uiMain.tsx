import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import '#src/features/app/app.css';
import type { Capabilities } from '#src/features/root/RootTypes.ts';
import {
  fetchGraph,
  fetchSource,
  requestOpen,
} from '#src/features/app/clients/GraphServerClient.ts';
import {
  fetchCommits,
  fetchComparison,
  fetchComparisonOffer,
} from '#src/features/app/clients/ComparisonClient.ts';
import { GraphRoot } from '#src/GraphRoot.tsx';

const sources: SourceProvider = { read: fetchSource, openUrl: () => null, open: requestOpen };

const container = document.querySelector('#root');
const parsed = await fetchGraph();
const comparisonOffered = await fetchComparisonOffer();
const capabilities: Capabilities = comparisonOffered
  ? { loadComparison: fetchComparison, listCommits: fetchCommits }
  : {};

if (container !== null) {
  const root = createRoot(container);
  if ('error' in parsed) {
    root.render(<p className="bg-load-error">{parsed.error}</p>);
  } else {
    root.render(
      <StrictMode>
        <GraphRoot
          graph={parsed.graph}
          sources={sources}
          linkScope="local"
          capabilities={capabilities}
        />
      </StrictMode>,
    );
  }
}
