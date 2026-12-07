import type {
  ExternalLocation,
  GraphExternal,
  GraphExternalEdge,
} from '#src/shared/graph-format/GraphTypes.ts';

export type ExternalUse = {
  kind: string;
  name: string;
  edgeKind: string;
  location: ExternalLocation;
};

export type ExternalsResult = { externals: GraphExternal[]; externalEdges: GraphExternalEdge[] };

export type HttpClient = { callable: string[]; methods: string[] };

export type ClientBinding = { client: HttpClient; imported: string };

export type PlacedUse = { from: number; use: ExternalUse };
