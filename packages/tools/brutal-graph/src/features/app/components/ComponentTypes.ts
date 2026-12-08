import type { ReactNode, RefObject } from 'react';
import type {
  AppChrome,
  ComparisonCapabilities,
  ExportAction,
  ExportEvent,
  ExportState,
  LayerScope,
  SceneActions,
  SceneView,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { CommitInfo, Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

export type GraphAppProps = {
  graph: Graph;
  sources?: SourceProvider;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export type AppContainerProps = GraphAppProps & {
  exportContext?: string;
  layers?: LayerScope;
  link?: LinkBinding;
  onHome?: () => void;
  banner?: ReactNode;
};

export type HeaderSlots = Pick<AppContainerProps, 'leading' | 'trailing' | 'onHome'>;

export type ExportMenuModel = ExportState & {
  framingChoice: boolean;
  canCopy: boolean;
  dispatch: (event: ExportEvent) => void;
  onRun: (action: ExportAction) => void;
};

export type GraphViewModel = {
  state: ViewState;
  dispatch: (action: ViewAction) => void;
  onBudgetChange: (value: number | null) => void;
  scene: SceneView;
  chrome: AppChrome;
  actions: SceneActions;
};

export type ExportBinding = { menu: ExportMenuModel; root: RefObject<HTMLDivElement | null> };

export type ChangesContainerProps = Omit<GraphAppProps, 'graph'> & {
  graph: Graph;
  layers: LayerScope;
  link: LinkBinding;
  onHome: () => void;
  capabilities: ComparisonCapabilities;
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

export type CyclesContainerProps = GraphAppProps & { link: LinkBinding; onHome: () => void };

export type HotContainerProps = CyclesContainerProps;
