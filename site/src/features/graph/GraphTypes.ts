import type { GithubRepoRef } from 'brutal-graph/analyze';

export type GraphInput =
  { kind: 'github'; ref: GithubRepoRef } | { kind: 'error'; message: string };
