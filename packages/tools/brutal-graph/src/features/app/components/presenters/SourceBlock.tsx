import type { ReactElement } from 'react';
import type { SourceFile, SourceProvider } from '#src/features/app/AppTypes.ts';
import { useSource } from '#src/features/app/hooks/useSource.ts';

type SourceBlockProps = { source: SourceFile; sources: SourceProvider | undefined };

export function SourceBlock({ source, sources }: SourceBlockProps): ReactElement {
  const code = useSource(sources, source);
  const url = sources?.openUrl(source.path) ?? null;
  return (
    <div className="bg-source">
      <div className="bg-source-head">
        <strong>Source</strong>
        {url !== null && (
          <a href={url} target="_blank" rel="noreferrer">
            Ouvrir
          </a>
        )}
      </div>
      {code === null && <p className="bg-source-missing">Sources non disponibles</p>}
      {typeof code === 'string' && <pre className="bg-source-code bg-mono">{code}</pre>}
    </div>
  );
}
