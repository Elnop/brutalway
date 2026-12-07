import type { ReactNode } from 'react';
import type { SourceProvider } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export type GraphAppProps = {
  graph: Graph;
  sources?: SourceProvider;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export type HeaderSlots = Pick<GraphAppProps, 'leading' | 'trailing'>;
