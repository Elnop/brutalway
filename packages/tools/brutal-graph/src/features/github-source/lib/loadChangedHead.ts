import type {
  Fetched,
  GithubLoadOptions,
  GithubSide,
  HeadRequest,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { headContents } from '#src/features/github-source/lib/headContents.ts';
import { selectHeadPaths } from '#src/features/github-source/lib/selectHeadPaths.ts';
import { memorySourceFs } from '#src/shared/source-fs/lib/memorySourceFs.ts';

export async function loadChangedHead(
  request: HeadRequest,
  options: GithubLoadOptions,
): Promise<Fetched<GithubSide>> {
  const selected = await selectHeadPaths(request.repository, request.head, options.fetch);
  if ('error' in selected) {
    return selected;
  }
  const contents = await headContents(request, selected.value, options);
  if ('error' in contents) {
    return contents;
  }
  const url = `https://github.com/${request.repository.owner}/${request.repository.repo}`;
  return { value: { fs: memorySourceFs(url, contents.value), commit: request.head, url } };
}
