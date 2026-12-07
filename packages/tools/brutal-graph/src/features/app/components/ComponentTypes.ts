import type { ReactNode } from 'react';
import type { LayerScope } from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type {
  CommitInfo,
  Comparison,
  ComparisonSource,
  Graph,
} from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

export type GraphAppProps = {
  graph: Graph;
  sources?: SourceProvider;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export type AppContainerProps = GraphAppProps & {
  layers?: LayerScope;
  link?: LinkBinding;
  onHome?: () => void;
  banner?: ReactNode;
};

export type HeaderSlots = Pick<AppContainerProps, 'leading' | 'trailing' | 'onHome'>;

export type ChangesContainerProps = Omit<GraphAppProps, 'graph'> & {
  graph: Graph;
  layers: LayerScope;
  link: LinkBinding;
  onHome: () => void;
  capabilities: ComparisonCapabilities;
};

export type ComparisonCapabilities = {
  loadComparison: (source: ComparisonSource) => Promise<Comparison>;
  listCommits?: (from?: string) => Promise<CommitInfo[]>;
};

export type CommitNavigation = { previous: string | null; next: string | null };

export type ChangesBarModel = {
  title: string;
  navigation: CommitNavigation;
  commits: CommitInfo[];
  current: string | null;
  truncated: boolean;
  onGo: (sha: string | null) => void;
};
