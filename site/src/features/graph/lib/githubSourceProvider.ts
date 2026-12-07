import type { SourceFs } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';

export function githubSourceProvider(
  fs: SourceFs,
  owner: string,
  repo: string,
  commit: string,
): SourceProvider {
  return {
    read: (path) => fs.read(path),
    openUrl: (path) => `https://github.com/${owner}/${repo}/blob/${commit}/${path}`,
  };
}
