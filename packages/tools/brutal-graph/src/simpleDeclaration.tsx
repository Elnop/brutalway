import { LAYERS } from '#src/features/app/configs/AppConfig.ts';
import type { LayerScope } from '#src/features/app/AppTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { AppContainer } from '#src/features/app/components/orchestrators/AppContainer.tsx';
import { SimpleBackdrop } from '#src/features/app/components/orchestrators/SimpleBackdrop.tsx';
import { PreviewBars } from '#src/features/app/components/presenters/PreviewBars.tsx';
import { folderPreview } from '#src/features/app/lib/folderPreview.ts';
import { layerIdsOf } from '#src/features/app/lib/layerIdsOf.ts';
import { SIMPLE_VIEW_ID, SIMPLE_VIEW_NAME } from '#src/features/root/RootConfig.ts';
import type { ViewDeclaration } from '#src/features/root/components/ComponentTypes.ts';

const SIMPLE_LAYERS: LayerScope = { view: SIMPLE_VIEW_ID, layers: LAYERS };

export function simpleDeclaration(sources: SourceProvider | undefined): ViewDeclaration {
  return {
    id: SIMPLE_VIEW_ID,
    name: SIMPLE_VIEW_NAME,
    layers: layerIdsOf(SIMPLE_VIEW_ID),
    preview: ({ graph }) => <PreviewBars rows={folderPreview(graph)} />,
    backdrop: (graph) => <SimpleBackdrop graph={graph} />,
    render: (view) => (
      <AppContainer
        {...view}
        layers={SIMPLE_LAYERS}
        {...(sources === undefined ? {} : { sources })}
      />
    ),
  };
}
