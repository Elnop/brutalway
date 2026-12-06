import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';

export type Resolution =
  | { kind: 'file'; path: string }
  | { kind: 'asset'; path: string }
  | { kind: 'external'; name: string }
  | { kind: 'unresolved' };

export type Resolver = {
  resolve: (fromPath: string, specifier: string, project: Project) => Resolution;
};

export type TsconfigPaths = { baseFolder: string; paths: Record<string, string[]> };

export type TsconfigLayer = {
  paths: { value: Record<string, string[]>; folder: string } | null;
  baseFolder: string | null;
};

export type PatternMatch = { pattern: string; captured: string };

export type ImportContext = {
  resolver: Resolver;
  packages: Map<string, Project>;
  projects: Project[];
};
