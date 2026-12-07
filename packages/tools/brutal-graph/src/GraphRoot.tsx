import { useMemo } from 'react';
import type { ReactElement } from 'react';
import type { SourceProvider } from '#src/features/app/AppTypes.ts';
import type { GraphAppProps } from '#src/features/app/components/ComponentTypes.ts';
import { GraphAppContainer } from '#src/features/app/components/GraphAppContainer.tsx';
import { SIMPLE_VIEW_ID, SIMPLE_VIEW_NAME } from '#src/features/root/RootConfig.ts';
import type { RootOptions, ViewDeclaration } from '#src/features/root/components/ComponentTypes.ts';
import { RootContainer } from '#src/features/root/components/orchestrators/RootContainer.tsx';

function viewDeclarations(sources: SourceProvider | undefined): ViewDeclaration[] {
  return [
    {
      id: SIMPLE_VIEW_ID,
      name: SIMPLE_VIEW_NAME,
      layers: [],
      render: (view) => (
        <GraphAppContainer {...view} {...(sources === undefined ? {} : { sources })} />
      ),
    },
  ];
}

export function GraphRoot({
  sources,
  ...rest
}: Omit<GraphAppProps, 'link' | 'onHome' | 'sources'> &
  RootOptions & { sources?: SourceProvider }): ReactElement {
  const views = useMemo(() => viewDeclarations(sources), [sources]);
  return <RootContainer {...rest} views={views} />;
}
