import type {
  GithubLoad,
  GithubLoadOptions,
  GithubRepoRef,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { downloadFiles } from '#src/features/github-source/lib/downloadFiles.ts';
import { listRepoFiles } from '#src/features/github-source/lib/listRepoFiles.ts';
import { tooManyFilesError } from '#src/features/github-source/lib/tooManyFilesError.ts';
import { memorySourceFs } from '#src/shared/source-fs/lib/memorySourceFs.ts';

export async function loadGithubRepo(
  repository: GithubRepoRef,
  options: GithubLoadOptions,
): Promise<GithubLoad> {
  const listing = await listRepoFiles(repository, options.fetch);
  if ('error' in listing) {
    return listing;
  }
  const tooMany = tooManyFilesError(listing.value.sources.length);
  if (tooMany !== null) {
    return { error: tooMany };
  }
  const files = await downloadFiles(repository, listing.value, options);
  if ('error' in files) {
    return files;
  }
  const url = `https://github.com/${repository.owner}/${repository.repo}`;
  return { fs: memorySourceFs(url, files.value), commit: listing.value.commit, url };
}
