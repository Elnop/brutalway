import type { ComparisonCapabilities } from '#src/features/app/AppTypes.ts';
import { revisionOf } from '#src/features/app/lib/revisionOf.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

type SourceSetup = {
  sources: SourceProvider | undefined;
  readSource: ComparisonCapabilities['readSource'];
  comparison: Comparison;
};

export function changesSources({
  sources,
  readSource,
  comparison,
}: SourceSetup): SourceProvider | undefined {
  if (sources === undefined && readSource === undefined) {
    return undefined;
  }
  return {
    read: (path) => {
      const revision = revisionOf(comparison, path);
      if (revision !== null && readSource !== undefined) {
        return readSource(revision, path);
      }
      return sources === undefined
        ? Promise.resolve(null)
        : sources.read(path, revision ?? undefined);
    },
    openUrl: (path) => sources?.openUrl(path) ?? null,
    ...(sources?.open === undefined ? {} : { open: sources.open }),
  };
}
