import { useMemo } from 'react';
import type { ChangesModel } from '#src/features/app/AppTypes.ts';
import type { ChangesContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { changesSources } from '#src/features/app/lib/changesSources.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

export function useSourceProvider(
  app: ChangesContainerProps,
  model: ChangesModel,
): SourceProvider | undefined {
  const { sources, capabilities } = app;
  const { readSource } = capabilities;
  const { comparison } = model;
  return useMemo(
    () => changesSources({ sources, readSource, comparison }),
    [sources, readSource, comparison],
  );
}
