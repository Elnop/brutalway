import type {
  CommitInfo,
  Comparison,
  ComparisonLoadOptions,
  ComparisonSource,
  Graph,
  Rename,
} from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

export type GithubFetch = (url: string, init?: { signal?: AbortSignal }) => Promise<Response>;

export type GithubRepoRef = {
  owner: string;
  repo: string;
  ref: string | null;
  subdir: string | null;
};

export type GithubLoadError = {
  code: 'not-found' | 'rate-limited' | 'truncated' | 'too-many-files' | 'network';
  message: string;
};

export type GithubLoad = { fs: SourceFs; commit: string; url: string } | { error: GithubLoadError };

export type GithubLoadOptions = {
  fetch: GithubFetch;
  concurrency?: number;
  onProgress?: (done: number, total: number, phase?: 'base' | 'head') => void;
};

export type Fetched<Value> = { value: Value } | { error: GithubLoadError };

export type SelectedPaths = { sources: string[]; kept: string[] };

export type RepoListing = { commit: string; sources: string[]; paths: string[] };

export type DownloadRequest = {
  repository: GithubRepoRef;
  commit: string;
  fetch: GithubFetch;
  size: number;
  paths: string[];
  onProgress: ((done: number, total: number) => void) | undefined;
};

export type GithubPullRef = { owner: string; repo: string; number: number };

export type GithubComparisonTarget =
  | { owner: string; repo: string; pull: number }
  | { owner: string; repo: string; base: string; head: string }
  | { owner: string; repo: string; commit: string };

export type GithubSide = { fs: SourceFs; commit: string; url: string };

export type GithubComparison =
  | {
      base: GithubSide;
      head: GithubSide;
      renames: Rename[];
      changed: string[];
      requestedBase: string;
      mergeBase: string;
      truncated: boolean;
    }
  | { error: GithubLoadError };

export type CommitPair = { base: string; head: string };

export type ComparedFile = {
  filename: string;
  previous: string | null;
  status: string;
  changes: number;
};

export type CompareListing = { mergeBase: string; files: ComparedFile[] };

export type HeadRequest = {
  repository: GithubRepoRef;
  head: string;
  files: ComparedFile[];
  base: GithubSide;
  whole: boolean;
};

export type ComparisonPlan = { baseRef: string; files: ComparedFile[]; exact: boolean };

export type ComparisonRequest = {
  repository: GithubRepoRef;
  pair: CommitPair;
  compared: CompareListing;
  useMergeBase: boolean;
};

export type GithubCommits = { commits: CommitInfo[] } | { error: GithubLoadError };

export type GithubCommitsTarget = { owner: string; repo: string; from: string | null };

export type GithubAnalyze = (side: GithubSide, label: string) => Promise<Graph>;

export type GithubComparisonOptions = {
  fetch: GithubFetch;
  analyze: GithubAnalyze;
  onProgress?: GithubLoadOptions['onProgress'];
};

export type GithubCapabilities = {
  loadComparison: (
    source: ComparisonSource,
    options?: ComparisonLoadOptions,
  ) => Promise<Comparison>;
  listCommits: (from?: string) => Promise<CommitInfo[]>;
  readSource: (revision: string, path: string) => Promise<string | null>;
};
