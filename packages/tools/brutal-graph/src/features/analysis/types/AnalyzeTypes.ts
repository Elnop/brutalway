import type { ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';
import type { ExternalLocation, ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

export type AnalyzeOptions = {
  label: string;
  url?: string | null;
  commit?: string | null;
  embedSources?: boolean;
  toolVersion: string;
  now?: () => Date;
};

export type LinkDraft = { from: number; to: number; kind: ImportKind };

export type FileScan = {
  links: LinkDraft[];
  externalUses: ExternalUse[];
  unresolved: string[];
  assets: number;
};

export type ImportSite = {
  context: ImportContext;
  indexOf: Map<string, number>;
  path: string;
  locate: (offset: number) => ExternalLocation;
};

export type RepoScan = {
  paths: string[];
  projects: Project[];
  codes: string[];
  scans: FileScan[];
};
