import { DEFAULT_DOWNLOAD_CONCURRENCY } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  DownloadRequest,
  Fetched,
  GithubLoadOptions,
  GithubRepoRef,
  RepoListing,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { downloadBatch } from '#src/features/github-source/lib/downloadBatch.ts';

async function downloadFrom(
  request: DownloadRequest,
  start: number,
  files: Record<string, string>,
): Promise<Fetched<Record<string, string>>> {
  if (start >= request.paths.length) {
    return { value: files };
  }
  const batch = await downloadBatch(request, request.paths.slice(start, start + request.size));
  if ('error' in batch) {
    return batch;
  }
  Object.assign(files, Object.fromEntries(batch.value));
  request.onProgress?.(Object.keys(files).length, request.paths.length);
  return downloadFrom(request, start + request.size, files);
}

export function downloadFiles(
  repository: GithubRepoRef,
  listing: RepoListing,
  options: GithubLoadOptions,
): Promise<Fetched<Record<string, string>>> {
  return downloadFrom(
    {
      repository,
      commit: listing.commit,
      fetch: options.fetch,
      size: Math.max(1, options.concurrency ?? DEFAULT_DOWNLOAD_CONCURRENCY),
      paths: listing.paths,
      onProgress: options.onProgress,
    },
    0,
    {},
  );
}
