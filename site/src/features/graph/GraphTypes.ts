import type { GithubRepoRef, Graph } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';

export type GraphInput =
  { kind: 'github'; ref: GithubRepoRef } | { kind: 'error'; message: string };

export type AnalysisState =
  | { status: 'idle' }
  | { status: 'reading' }
  | { status: 'loading'; done: number; total: number }
  | { status: 'ready'; graph: Graph; sources: SourceProvider; warning: string | null }
  | { status: 'error'; message: string; cliHint: boolean };

export type PendingAnalysisState = Exclude<AnalysisState, { status: 'ready' }>;

export type StoredAnalysis = {
  ref: GithubRepoRef | null;
  attempt: number;
  state: AnalysisState;
};

export type JsonInput = { id: number; name: string; state: AnalysisState };
