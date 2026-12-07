import type { Dispatch, ReactElement, ReactNode, SetStateAction } from 'react';
import type {
  Capabilities,
  EntryPoint,
  LocationState,
  Notice,
  Route,
  ViewRef,
} from '#src/features/root/RootTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export type ViewRenderProps = {
  graph: Graph;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  link: LinkBinding;
  onHome: () => void;
};

export type ViewDeclaration = ViewRef & {
  name: string;
  layers: string[];
  render: (props: ViewRenderProps) => ReactElement;
};

export type RootOptions = {
  linkScope?: 'public' | 'local';
  shareUrl?: () => string;
  entryPoints?: EntryPoint[];
  initialFragment?: string;
  capabilities?: Capabilities;
};

export type GraphRootContainerProps = RootOptions & {
  graph: Graph;
  title?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  views: ViewDeclaration[];
};

export type FragmentLocation = {
  fragment: string;
  revision: number;
  push: (fragment: string) => void;
  replace: (fragment: string) => void;
};

export type CopyStatus = 'idle' | 'copied' | 'failed';

export type SetLocationState = Dispatch<SetStateAction<LocationState>>;

export type RootNotice = {
  notice: Notice | null;
  dismiss: () => void;
  ignore: (items: string[]) => void;
};

export type RootRouting = { route: Route<ViewDeclaration>; entries: EntryPoint[] };

export type RootNavigation = { goHome: () => void; openEntry: (entry: EntryPoint) => void };

export type RoutingScope = {
  views: ViewDeclaration[];
  entryPoints?: EntryPoint[];
  capabilities?: Capabilities;
  fragment: string;
};

export type GraphRootModel = RootRouting &
  RootNavigation & {
    title: string;
    notice: RootNotice;
    link: LinkBinding;
  };
