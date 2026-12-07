import type { SourceOpener } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

const WEB_URL = /^https?:\/\//iu;

export function sourceOpener(
  sources: SourceProvider | undefined,
  path: string,
): SourceOpener | null {
  const open = sources?.open;
  if (open !== undefined) {
    return { kind: 'call', open: () => open(path) };
  }
  const url = sources?.openUrl(path) ?? null;
  return url !== null && WEB_URL.test(url) ? { kind: 'link', url } : null;
}
