import type { ReactElement } from 'react';
import { LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { LayerScope } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { ChangesContainer } from '#src/features/app/components/orchestrators/ChangesContainer.tsx';
import { ChangesGlance } from '#src/features/app/components/orchestrators/ChangesGlance.tsx';
import { layerIdsOf } from '#src/features/app/lib/layerIdsOf.ts';
import { CHANGES_VIEW_ID, CHANGES_VIEW_NAME } from '#src/features/root/RootConfig.ts';
import type { Capabilities } from '#src/features/root/RootTypes.ts';
import type {
  ViewDeclaration,
  ViewRenderProps,
} from '#src/features/root/components/ComponentTypes.ts';

const CHANGES_LAYERS: LayerScope = { view: CHANGES_VIEW_ID, layers: LAYERS };

function renderChanges(view: ViewRenderProps, sources: SourceProvider | undefined): ReactElement {
  const { loadComparison, listCommits, readSource } = view.capabilities;
  if (loadComparison === undefined) {
    return <></>;
  }
  const capabilities = {
    loadComparison,
    ...(listCommits === undefined ? {} : { listCommits }),
    ...(readSource === undefined ? {} : { readSource }),
  };
  return (
    <ChangesContainer
      {...view}
      layers={CHANGES_LAYERS}
      capabilities={capabilities}
      {...(sources === undefined ? {} : { sources })}
    />
  );
}

function renderPreview(load: Capabilities['loadComparison']): ReactElement {
  return load === undefined ? <></> : <ChangesGlance load={load} />;
}

export function changesDeclaration(sources: SourceProvider | undefined): ViewDeclaration {
  return {
    id: CHANGES_VIEW_ID,
    name: CHANGES_VIEW_NAME,
    requires: ['loadComparison'],
    layers: layerIdsOf(CHANGES_VIEW_ID),
    preview: ({ capabilities }) => renderPreview(capabilities.loadComparison),
    render: (view) => renderChanges(view, sources),
  };
}
