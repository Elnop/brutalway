import type { ReactElement } from 'react';
import type { GraphAppProps } from '#src/features/app/components/ComponentTypes.ts';
import { AppContainer } from '#src/features/app/components/orchestrators/AppContainer.tsx';

export function GraphApp(props: GraphAppProps): ReactElement {
  return <AppContainer {...props} />;
}
