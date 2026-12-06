import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

export type CliArgs = {
  dir: string;
  port: number;
  open: boolean;
  json: string | null;
  embedSources: boolean;
};

export type ServeOptions = { graph: Graph; fs: SourceFs; uiDir: string; port: number };

export type Served = { hosts: string[] };

export type Route = (request: IncomingMessage, response: ServerResponse, url: URL) => Promise<void>;

export type Site = { served: Served; routes: Record<string, Route>; uiDir: string };
