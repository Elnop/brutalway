import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { LAYERS } from '#src/features/app/AppConfig.ts';
import type { LayerScope } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { GraphAppContainer } from '#src/features/app/components/GraphAppContainer.tsx';
import { preferredItems } from '#src/features/app/lib/preferredItems.ts';
import { SIMPLE_VIEW_ID, SIMPLE_VIEW_NAME } from '#src/features/root/RootConfig.ts';
import type {
  GraphRootProps,
  ViewDeclaration,
} from '#src/features/root/components/ComponentTypes.ts';
import { RootContainer } from '#src/features/root/components/orchestrators/RootContainer.tsx';

const SIMPLE_LAYERS: LayerScope = { view: SIMPLE_VIEW_ID, layers: LAYERS };

function viewDeclarations(sources: SourceProvider | undefined): ViewDeclaration[] {
  return [
    {
      id: SIMPLE_VIEW_ID,
      name: SIMPLE_VIEW_NAME,
      layers: LAYERS.filter((layer) => layer.views.includes(SIMPLE_VIEW_ID)).map(
        (layer) => layer.id,
      ),
      render: (view) => (
        <GraphAppContainer
          {...view}
          layers={SIMPLE_LAYERS}
          {...(sources === undefined ? {} : { sources })}
        />
      ),
    },
  ];
}

export function GraphRoot({ sources, ...rest }: GraphRootProps): ReactElement {
  const views = useMemo(() => viewDeclarations(sources), [sources]);
  return <RootContainer {...rest} views={views} preferredItems={preferredItems} />;
}
