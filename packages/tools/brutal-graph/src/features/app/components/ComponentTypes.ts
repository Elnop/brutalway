import type { ReactNode } from 'react';
import type { LayerScope } from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

export type GraphAppProps = {
  graph: Graph;
  sources?: SourceProvider;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export type GraphAppContainerProps = GraphAppProps & {
  layers?: LayerScope;
  link?: LinkBinding;
  onHome?: () => void;
};

export type HeaderSlots = Pick<GraphAppContainerProps, 'leading' | 'trailing' | 'onHome'>;
