import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
export { FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
export type {
  Graph,
  GraphEdge,
  ExternalLocation,
  GraphExternal,
  GraphExternalEdge,
  GraphFile,
  GraphProject,
  ImportKind,
  Lang,
  ParsedGraph,
  Role,
  VersionCheck,
} from '#src/shared/graph-format/GraphTypes.ts';
export { checkFormatVersion } from '#src/shared/graph-format/lib/checkFormatVersion.ts';
export { parseGraphJson } from '#src/shared/graph-format/lib/parseGraphJson.ts';
export { memorySourceFs } from '#src/shared/source-fs/lib/memorySourceFs.ts';
export type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';
export { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
export type { AnalyzeOptions } from '#src/features/analysis/types/AnalyzeTypes.ts';
export { MAX_GITHUB_FILES } from '#src/features/github-source/GithubSourceConfig.ts';
export type {
  GithubFetch,
  GithubLoad,
  GithubLoadError,
  GithubLoadOptions,
  GithubRepoRef,
} from '#src/features/github-source/GithubSourceTypes.ts';
export { loadGithubRepo } from '#src/features/github-source/lib/loadGithubRepo.ts';
export { parseGithubUrl } from '#src/features/github-source/lib/parseGithubUrl.ts';
export { DIFF_FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
export type {
  Change,
  ContentReader,
  DiffCycle,
  DiffEdge,
  DiffExternalEdge,
  GraphDiff,
  Rename,
} from '#src/shared/graph-format/GraphTypes.ts';
export { changedPaths } from '#src/shared/graph-format/lib/changedPaths.ts';
export { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
export type {
  GithubComparison,
  GithubComparisonTarget,
  GithubPullRef,
  GithubSide,
} from '#src/features/github-source/GithubSourceTypes.ts';
import type {
  GithubCapabilities,
  GithubFetch,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { githubLoaders } from '#src/features/github-source/lib/githubLoaders.ts';
export { loadGithubComparison } from '#src/features/github-source/lib/loadGithubComparison.ts';
export { parseGithubPullUrl } from '#src/features/github-source/lib/parseGithubPullUrl.ts';
export type {
  Comparison,
  ComparisonSource,
  CommitInfo,
} from '#src/shared/graph-format/GraphTypes.ts';
export { loadGithubCommits } from '#src/features/github-source/lib/loadGithubCommits.ts';
export type {
  GithubCapabilities,
  GithubCommits,
  GithubCommitsTarget,
} from '#src/features/github-source/GithubSourceTypes.ts';

type GithubCapabilitiesOptions = { fetch: GithubFetch; toolVersion: string };

export function githubCapabilities(
  repository: { owner: string; repo: string },
  options: GithubCapabilitiesOptions,
): GithubCapabilities {
  return githubLoaders(repository, {
    fetch: options.fetch,
    analyze: (side, label) =>
      analyzeRepo(side.fs, {
        label,
        toolVersion: options.toolVersion,
        url: side.url,
        commit: side.commit,
      }),
  });
}
