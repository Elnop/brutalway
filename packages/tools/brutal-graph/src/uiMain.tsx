import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SourceProvider } from '#src/features/app/AppTypes.ts';
import '#src/features/app/app.css';
import { GraphAppContainer } from '#src/features/app/components/GraphAppContainer.tsx';
import {
  fetchGraph,
  fetchSource,
  openSourceUrl,
  requestOpen,
} from '#src/features/app/GraphServerClient.ts';

const sources: SourceProvider = { read: fetchSource, openUrl: openSourceUrl, open: requestOpen };

const container = document.querySelector('#root');
const parsed = await fetchGraph();

if (container !== null) {
  const root = createRoot(container);
  if ('error' in parsed) {
    root.render(<p className="bg-load-error">{parsed.error}</p>);
  } else {
    root.render(
      <StrictMode>
        <GraphAppContainer graph={parsed.graph} sources={sources} />
      </StrictMode>,
    );
  }
}
