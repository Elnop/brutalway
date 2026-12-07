import { analyzeRepo, loadGithubRepo } from 'brutal-graph/analyze';
import type { GithubFetch, GithubRepoRef } from 'brutal-graph/analyze';
import type { AnalysisState } from '@/features/graph/GraphTypes.ts';
import { githubErrorMessage } from '@/features/graph/lib/githubErrorMessage.ts';
import { githubSourceProvider } from '@/features/graph/lib/githubSourceProvider.ts';

const TOOL_VERSION = '0.2.0';
const CLI_HINT_CODES = ['too-many-files', 'truncated'];

type AnalyzeGithubOptions = {
  fetch: GithubFetch;
  onProgress: (done: number, total: number) => void;
};

export async function analyzeGithub(
  ref: GithubRepoRef,
  options: AnalyzeGithubOptions,
): Promise<AnalysisState> {
  const loaded = await loadGithubRepo(ref, options);
  if ('error' in loaded) {
    return {
      status: 'error',
      message: githubErrorMessage(loaded.error),
      cliHint: CLI_HINT_CODES.includes(loaded.error.code),
    };
  }
  const graph = await analyzeRepo(loaded.fs, {
    label: `${ref.owner}/${ref.repo}`,
    url: loaded.url,
    commit: loaded.commit,
    toolVersion: TOOL_VERSION,
  });
  const sources = githubSourceProvider(loaded.fs, ref.owner, ref.repo, loaded.commit);
  return { status: 'ready', graph, sources, warning: null };
}
