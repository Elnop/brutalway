import type { ReactNode } from 'react';
import type { SourceProvider } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export type LinkBinding = {
  view: string;
  fragment: string;
  revision: number;
  onWrite: (mode: 'push' | 'replace', fragment: string) => void;
  onIgnored: (items: string[]) => void;
};

export type GraphAppProps = {
  graph: Graph;
  sources?: SourceProvider;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  link?: LinkBinding;
};

export type HeaderSlots = Pick<GraphAppProps, 'leading' | 'trailing'>;
