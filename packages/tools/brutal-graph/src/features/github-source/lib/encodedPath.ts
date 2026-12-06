import type { GithubRepoRef } from '#src/features/github-source/GithubSourceTypes.ts';

export function encodedPath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

export function encodedRepo(repository: GithubRepoRef): string {
  return `${encodeURIComponent(repository.owner)}/${encodeURIComponent(repository.repo)}`;
}
