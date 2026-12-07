import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

export type Analyze = (fs: SourceFs, commit: string | null) => Promise<Graph>;

export type Side = { fs: SourceFs; graph: Graph };

export type LoadSide = (commit: string | null) => Promise<Side>;

export type CompareSpec = { base: string; head: string | null };

export type TreeEntry = { path: string; oid: string; symlink: boolean };

export type CompareInput = {
  root: string;
  refs: CompareSpec;
  base: Side;
  head: Side;
};

export type GitRun = {
  args: string[];
  cwd: string;
  input?: string;
  env?: NodeJS.ProcessEnv;
};

export type CliArgs = {
  dir: string;
  port: number;
  open: boolean;
  json: string | null;
  embedSources: boolean;
  compare: CompareSpec | null;
  ignoredWithCompare: string[];
};

export type ComparisonContext = { root: string; load: LoadSide };

export type ServeOptions = {
  graph: Graph;
  fs: SourceFs;
  uiDir: string;
  port: number;
  comparison?: ComparisonContext;
};

export type Served = { hosts: string[] };

export type Route = (request: IncomingMessage, response: ServerResponse, url: URL) => Promise<void>;

export type Site = { served: Served; routes: Record<string, Route>; uiDir: string };
