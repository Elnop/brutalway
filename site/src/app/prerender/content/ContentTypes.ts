import type {
  DocEntry,
  DocSource,
  PackageCategory,
  RoadmapIssue,
} from '@/features/docs/DocsTypes.ts';

export type ContentPage = {
  sourceKey: string;
  path: string;
  markdown: string;
  title: string;
  lastModified: string | undefined;
};

export type SiteContent = {
  entries: DocEntry[];
  pages: ContentPage[];
  categories: PackageCategory[];
  sources: DocSource[];
};

export type LoadOptions = {
  rootDir: string;
  sources: DocSource[];
  issuesOf: (repo: string) => Promise<RoadmapIssue[]>;
  isTracked: (repositoryFile: string) => boolean;
  lastModifiedOf: (repositoryFile: string) => string | undefined;
};
