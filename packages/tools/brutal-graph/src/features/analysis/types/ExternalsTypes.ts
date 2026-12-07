import type {
  ExternalLocation,
  GraphExternal,
  GraphExternalEdge,
} from '#src/shared/graph-format/GraphTypes.ts';

export type ExternalUse = {
  kind: string;
  name: string;
  edgeKind: string;
  scope?: string;
  location: ExternalLocation;
};

export type ExternalsResult = { externals: GraphExternal[]; externalEdges: GraphExternalEdge[] };

export type HttpClient = { callable: string[]; methods: string[]; factories: string[] };

export type ClientBinding = { client: HttpClient; imported: string; base: string | null };

export type CallScope = { bindings: Map<string, ClientBinding>; fetchShadowed: boolean };

export type PlacedUse = { from: number; use: ExternalUse };
