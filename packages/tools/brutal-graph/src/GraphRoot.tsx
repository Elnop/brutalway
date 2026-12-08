import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { LayerScope } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { cyclesDeclaration } from '#src/cyclesDeclaration.tsx';
import { hotDeclaration } from '#src/hotDeclaration.tsx';
import { ChangesContainer } from '#src/features/app/components/orchestrators/ChangesContainer.tsx';
import { AppContainer } from '#src/features/app/components/orchestrators/AppContainer.tsx';
import { preferredItems } from '#src/features/app/lib/preferredItems.ts';
import {
  CHANGES_VIEW_ID,
  CHANGES_VIEW_NAME,
  SIMPLE_VIEW_ID,
  SIMPLE_VIEW_NAME,
} from '#src/features/root/RootConfig.ts';
import type {
  GraphRootProps,
  ViewDeclaration,
  ViewRenderProps,
} from '#src/features/root/components/ComponentTypes.ts';
import { RootContainer } from '#src/features/root/components/orchestrators/RootContainer.tsx';

const SIMPLE_LAYERS: LayerScope = { view: SIMPLE_VIEW_ID, layers: LAYERS };
const CHANGES_LAYERS: LayerScope = { view: CHANGES_VIEW_ID, layers: LAYERS };

function layerIdsOf(view: string): string[] {
  return LAYERS.filter((layer) => layer.views.includes(view)).map((layer) => layer.id);
}

function simpleDeclaration(sources: SourceProvider | undefined): ViewDeclaration {
  return {
    id: SIMPLE_VIEW_ID,
    name: SIMPLE_VIEW_NAME,
    layers: layerIdsOf(SIMPLE_VIEW_ID),
    render: (view) => (
      <AppContainer
        {...view}
        layers={SIMPLE_LAYERS}
        {...(sources === undefined ? {} : { sources })}
      />
    ),
  };
}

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

function changesDeclaration(sources: SourceProvider | undefined): ViewDeclaration {
  return {
    id: CHANGES_VIEW_ID,
    name: CHANGES_VIEW_NAME,
    requires: ['loadComparison'],
    layers: layerIdsOf(CHANGES_VIEW_ID),
    render: (view) => renderChanges(view, sources),
  };
}

export function GraphRoot({ sources, ...rest }: GraphRootProps): ReactElement {
  const views = useMemo(
    () => [
      simpleDeclaration(sources),
      changesDeclaration(sources),
      cyclesDeclaration(sources),
      hotDeclaration(sources),
    ],
    [sources],
  );
  return <RootContainer {...rest} views={views} preferredItems={preferredItems} />;
}
