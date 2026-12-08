import { useMemo } from 'react';
import { CHANGES_VIEW_ID } from '#src/features/app/configs/AppConfig.ts';
import type { ChangesModel, LayerScope } from '#src/features/app/AppTypes.ts';
import type { ChangesContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { useSourceProvider } from '#src/features/app/hooks/useSourceProvider.ts';
import { changesLink } from '#src/features/app/lib/changesLink.ts';
import { changesOverlay } from '#src/features/app/lib/changesOverlay.ts';
import { initialOpening } from '#src/features/app/lib/initialOpening.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import type { ParsedSource } from '#src/shared/graph-format/GraphTypes.ts';

type ChangesScope = { scope: LayerScope; link: LinkBinding; sources: SourceProvider | undefined };

export function useChangesScope(
  app: ChangesContainerProps,
  model: ChangesModel,
  parsed: ParsedSource,
): ChangesScope {
  const opening = useMemo(() => initialOpening(model), [model]);
  const scope = useMemo(
    () => ({ view: CHANGES_VIEW_ID, layers: app.layers.layers, overlay: changesOverlay(model) }),
    [app.layers, model],
  );
  const link = useMemo(
    () => changesLink(app.link, { ...parsed, opening }),
    [app.link, parsed, opening],
  );
  const sources = useSourceProvider(app, model);
  return { scope, link, sources };
}
