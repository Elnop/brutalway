import type { ReactNode, RefObject } from 'react';
import type {
  AppChrome,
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

export type ExportMenuModel = ExportState & {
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
