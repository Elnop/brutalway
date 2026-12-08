import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';
import { cyclesFigure } from '#src/features/app/lib/cyclesFigure.ts';
import { CyclesContainer } from '#src/features/app/components/orchestrators/CyclesContainer.tsx';
import { CYCLES_VIEW_ID, CYCLES_VIEW_NAME } from '#src/features/root/RootConfig.ts';
import type { ViewDeclaration } from '#src/features/root/components/ComponentTypes.ts';

export function cyclesDeclaration(sources: SourceProvider | undefined): ViewDeclaration {
  return {
    id: CYCLES_VIEW_ID,
    name: CYCLES_VIEW_NAME,
    layers: [],
    figure: cyclesFigure,
    render: (view) => <CyclesContainer {...view} {...(sources === undefined ? {} : { sources })} />,
  };
}
