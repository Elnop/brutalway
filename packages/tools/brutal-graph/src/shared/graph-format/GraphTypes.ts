export type Role =
  'entry' | 'component' | 'hook' | 'module' | 'types' | 'config' | 'style' | 'content' | 'test';
export type Lang = 'ts' | 'tsx' | 'js' | 'jsx' | 'css';
export type ImportKind = 'static' | 'dynamic' | 'require' | 'reexport' | 'type' | 'css';
export type GraphFile = { path: string; role: Role; lang: Lang; size: number; content?: string };
export type GraphEdge = { from: number; to: number; kind: ImportKind; cycle: boolean };
export type GraphProject = { path: string; name: string | null };
export type GraphExternal = { id: string; kind: string; name: string; scope?: string };
export type ExternalLocation = { line: number; column: number; target?: string };
export type GraphExternalEdge = {
  from: number;
  to: number;
  kind: string;
  locations: ExternalLocation[];
};
export type GraphUnresolved = { from: number; specifier: string };
export type Graph = {
  formatVersion: string;
  tool: { name: 'brutal-graph'; version: string };
  createdAt: string;
  repo: { label: string; url: string | null; commit: string | null };
  projects: GraphProject[];
  files: GraphFile[];
  edges: GraphEdge[];
  externals: GraphExternal[];
  externalEdges: GraphExternalEdge[];
  unresolved: number;
  unresolvedImports: GraphUnresolved[];
  assets?: number;
};
export type VersionCheck = 'ok' | 'newer-minor' | 'newer-major' | 'invalid';
export type ParsedGraph = { graph: Graph; warning: string | null } | { error: string };

export type Rename = { from: string; to: string };

export type DiffEdge = { from: string; to: string; kind: ImportKind };

export type DiffExternalEdge = { path: string; externalId: string; kind: string };

export type DiffCycle = { files: string[] };

export type Change<Item> = { added: Item[]; removed: Item[] };

export type GraphDiff = {
  diffFormatVersion: string;
  tool: Graph['tool'];
  base: Graph['repo'];
  head: Graph['repo'];
  files: Change<string> & { kept: number; renamed: Rename[]; changed: string[] };
  edges: Change<DiffEdge> & { kept: number };
  cycles: { appeared: DiffCycle[]; disappeared: DiffCycle[] };
  externals: Change<GraphExternal>;
  externalEdges: Change<DiffExternalEdge> & { kept: number };
};

export type ComparisonSource =
  | { kind: 'pr'; number: number }
  | { kind: 'commits'; base: string; head: string }
  | { kind: 'commit'; sha: string }
  | { kind: 'worktree'; base: string }
  | { kind: 'default' };

export type ComparisonLoadOptions = { signal?: AbortSignal };

export type Comparison = { base: Graph; head: Graph; diff: GraphDiff; truncated?: boolean };

export type CommitInfo = { sha: string; parent: string | null; subject: string; date: string };

export type SourceRecord = Record<string, string[]>;

export type ParsedSource = { source: ComparisonSource; ignored: string[] };

export type ContentReader = { read: (path: string) => Promise<string | null> };

export type KeyedChange<Item> = Change<Item> & { kept: number };

export type PathMapper = (path: string) => string;

export type DiffSide = { graph: Graph; pathOf: PathMapper };

export type DiffContents = Pick<GraphDiff, 'edges' | 'cycles' | 'externals' | 'externalEdges'>;

export type FieldName =
  | 'path'
  | 'role'
  | 'lang'
  | 'size'
  | 'content'
  | 'from'
  | 'to'
  | 'kind'
  | 'cycle'
  | 'name'
  | 'scope'
  | 'count'
  | 'version'
  | 'label'
  | 'url'
  | 'commit'
  | 'tool'
  | 'repo'
  | 'createdAt'
  | 'unresolved'
  | 'unresolvedImports'
  | 'specifier'
  | 'assets'
  | 'formatVersion'
  | 'projects'
  | 'files'
  | 'edges'
  | 'externals'
  | 'externalEdges'
  | 'id'
  | 'locations'
  | 'line'
  | 'column'
  | 'target'
  | 'error'
  | 'diff'
  | 'diffFormatVersion'
  | 'base'
  | 'head'
  | 'truncated'
  | 'sha'
  | 'parent'
  | 'subject'
  | 'date';

export type JsonObject = Partial<Record<FieldName, unknown>>;

export type Edge = { from: number; to: number };

export type SccWalk = {
  order: number[];
  low: number[];
  onStack: boolean[];
  stack: number[];
  component: number[];
  counter: number;
  componentCount: number;
};

export type SccFrame = { node: number; next: number };
