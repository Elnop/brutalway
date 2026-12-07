import type { ReactElement } from 'react';
import type { SourceFile, SourceOpener } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { useSource } from '#src/features/app/hooks/useSource.ts';
import { sourceOpener } from '#src/features/app/lib/sourceOpener.ts';

type SourceBlockProps = { source: SourceFile; sources: SourceProvider | undefined };

type OpenSourceProps = { opener: SourceOpener };

function OpenSource({ opener }: OpenSourceProps): ReactElement {
  if (opener.kind === 'link') {
    return (
      <a href={opener.url} target="_blank" rel="noreferrer">
        Ouvrir
      </a>
    );
  }
  return (
    <button type="button" className="bg-source-open" onClick={opener.open}>
      Ouvrir
    </button>
  );
}

export function SourceBlock({ source, sources }: SourceBlockProps): ReactElement {
  const code = useSource(sources, source);
  const opener = sourceOpener(sources, source.path);
  return (
    <div className="bg-source">
      <div className="bg-source-head">
        <strong>Source</strong>
        {opener !== null && <OpenSource opener={opener} />}
      </div>
      {code === null && <p className="bg-source-missing">Sources non disponibles</p>}
      {typeof code === 'string' && <pre className="bg-source-code bg-mono">{code}</pre>}
    </div>
  );
}
