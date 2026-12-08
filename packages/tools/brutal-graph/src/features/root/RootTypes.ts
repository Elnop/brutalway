import type {
  CommitInfo,
  Comparison,
  ComparisonLoadOptions,
  ComparisonSource,
  Graph,
} from '#src/shared/graph-format/GraphTypes.ts';

export type EntryPoint = {
  id: string;
  name: string;
  description: string;
  view: string;
  state: Record<string, string>;
  requires?: string[];
};

export type Capabilities = {
  loadRevision?: (ref: string) => Promise<Graph>;
  loadComparison?: (
    source: ComparisonSource,
    options?: ComparisonLoadOptions,
  ) => Promise<Comparison>;
  listCommits?: (from?: string) => Promise<CommitInfo[]>;
  readSource?: (revision: string, path: string) => Promise<string | null>;
};

export type PreviewProps = { graph: Graph; capabilities: Capabilities };

export type Previewable<Preview> = {
  id: string;
  preview?: (props: PreviewProps) => Preview;
};

export type Backdropped<Backdrop> = { backdrop?: (graph: Graph) => Backdrop };

export type ViewRef = {
  id: string;
  requires?: string[];
  layers?: string[];
};

export type Route<V extends { id: string }> =
  | { kind: 'landing' }
  | { kind: 'view'; view: V }
  | { kind: 'unknown'; id: string }
  | { kind: 'unavailable'; id: string };

export type Notice = { title: string; items: string[] };

export type Figure = { label: string; value: string; note?: string };

export type HistoryMode = 'push' | 'replace';

export type HistoryWriter = {
  pushState: (data: null, unused: string, url: string) => void;
  replaceState: (data: null, unused: string, url: string) => void;
};

export type LocationState = { fragment: string; revision: number };

export type MissingRoute = Extract<Route<{ id: string }>, { kind: 'unknown' | 'unavailable' }>;

export type Dismissal = { routeId: string; dismissedId: string | null };
