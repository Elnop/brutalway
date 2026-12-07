import { useEffect, useState } from 'react';
import type { SourceFile } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

type Loaded = { path: string | null; code: string | null };

export function useSource(
  sources: SourceProvider | undefined,
  file: SourceFile,
): string | null | undefined {
  const [loaded, setLoaded] = useState<Loaded>({ path: null, code: null });
  const { path, content } = file;
  useEffect(() => {
    if (sources === undefined) {
      return undefined;
    }
    const request = { current: true };
    sources.read(path).then(
      (code) => request.current && setLoaded({ path, code }),
      () => request.current && setLoaded({ path, code: null }),
    );
    return () => {
      request.current = false;
    };
  }, [sources, path]);
  if (sources === undefined) {
    return content;
  }
  return loaded.path === path ? (loaded.code ?? content) : undefined;
}
