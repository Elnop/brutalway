import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { hotFigure } from '#src/features/app/lib/hotFigure.ts';
import { HotContainer } from '#src/features/app/components/orchestrators/HotContainer.tsx';
import { HOT_VIEW_ID, HOT_VIEW_NAME } from '#src/features/root/RootConfig.ts';
import type { ViewDeclaration } from '#src/features/root/components/ComponentTypes.ts';

export function hotDeclaration(sources: SourceProvider | undefined): ViewDeclaration {
  return {
    id: HOT_VIEW_ID,
    name: HOT_VIEW_NAME,
    layers: [],
    figure: hotFigure,
    render: (view) => <HotContainer {...view} {...(sources === undefined ? {} : { sources })} />,
  };
}
