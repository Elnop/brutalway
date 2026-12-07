import type { ReactNode } from 'react';
import type { LayerScope, SourceProvider } from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export type GraphAppProps = {
  graph: Graph;
  sources?: SourceProvider;
  layers?: LayerScope;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  link?: LinkBinding;
  onHome?: () => void;
};

export type HeaderSlots = Pick<GraphAppProps, 'leading' | 'trailing' | 'onHome'>;
