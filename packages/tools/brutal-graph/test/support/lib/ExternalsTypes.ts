import type { ExternalLocation } from '#src/shared/graph-format/GraphTypes.ts';

export type ExternalUse = {
  file: string;
  external: string;
  kind?: string;
  locations?: ExternalLocation[];
};
