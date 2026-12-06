import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type { ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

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
  externals: string[];
  unresolved: string[];
  assets: number;
};

export type RepoScan = {
  paths: string[];
  projects: Project[];
  codes: string[];
  scans: FileScan[];
};
