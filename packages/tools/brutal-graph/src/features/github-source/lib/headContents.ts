import { COMPARE_FILES_LIMIT } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  Fetched,
  GithubLoadOptions,
  HeadRequest,
  SelectedPaths,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { downloadFiles } from '#src/features/github-source/lib/downloadFiles.ts';
import { reusedContents } from '#src/features/github-source/lib/reusedContents.ts';

export async function headContents(
  request: HeadRequest,
  selected: SelectedPaths,
  options: GithubLoadOptions,
): Promise<Fetched<Record<string, string>>> {
  const cut = request.whole || request.files.length >= COMPARE_FILES_LIMIT;
  const reused = cut ? {} : await reusedContents(selected.kept, request.files, request.base);
  const listing = {
    commit: request.head,
    sources: selected.sources,
    paths: selected.kept.filter((path) => !(path in reused)),
  };
  const downloaded = await downloadFiles(request.repository, listing, options);
  return 'error' in downloaded ? downloaded : { value: { ...reused, ...downloaded.value } };
}
