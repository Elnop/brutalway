import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

export type GithubFetch = (url: string) => Promise<Response>;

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
  onProgress?: (done: number, total: number) => void;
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
