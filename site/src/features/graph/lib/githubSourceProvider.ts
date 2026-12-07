import type { SourceFs } from 'brutal-graph/analyze';
import type { SourceProvider } from 'brutal-graph/app';

function encodedPath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

export function githubBlobUrl(owner: string, repo: string, commit: string, path: string): string {
  const blobRoot = [owner, repo, 'blob', commit].map(encodeURIComponent).join('/');
  return `https://github.com/${blobRoot}/${encodedPath(path)}`;
}

export function githubSourceProvider(
  fs: SourceFs,
  owner: string,
  repo: string,
  commit: string,
): SourceProvider {
  return {
    read: (path) => fs.read(path),
    openUrl: (path) => githubBlobUrl(owner, repo, commit, path),
  };
}
