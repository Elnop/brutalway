export type Role =
  'entry' | 'component' | 'hook' | 'module' | 'types' | 'config' | 'style' | 'content' | 'test';
export type Lang = 'ts' | 'tsx' | 'js' | 'jsx' | 'css';
export type ImportKind = 'static' | 'dynamic' | 'require' | 'reexport' | 'type' | 'css';
export type GraphFile = { path: string; role: Role; lang: Lang; size: number; content?: string };
export type GraphEdge = { from: number; to: number; kind: ImportKind; cycle: boolean };
export type GraphProject = { path: string; name: string | null };
export type GraphExternal = { name: string; count: number };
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
  | 'externals';

export type JsonObject = Partial<Record<FieldName, unknown>>;
