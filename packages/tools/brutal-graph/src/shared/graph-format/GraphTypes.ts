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
  | 'target';

export type JsonObject = Partial<Record<FieldName, unknown>>;
