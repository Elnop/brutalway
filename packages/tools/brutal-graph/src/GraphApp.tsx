import type { ReactElement } from 'react';
import type { GraphAppProps } from '#src/features/app/components/ComponentTypes.ts';
import { GraphAppContainer } from '#src/features/app/components/GraphAppContainer.tsx';

export function GraphApp(props: GraphAppProps): ReactElement {
  return <GraphAppContainer {...props} />;
}
