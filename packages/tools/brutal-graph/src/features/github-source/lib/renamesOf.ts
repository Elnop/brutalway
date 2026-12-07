import type { Rename } from '#src/shared/graph-format/GraphTypes.ts';
import type { ComparedFile } from '#src/features/github-source/GithubSourceTypes.ts';

export function renamesOf(files: ComparedFile[]): Rename[] {
  return files.flatMap((file) =>
    file.status === 'renamed' && file.previous !== null
      ? [{ from: file.previous, to: file.filename }]
      : [],
  );
}
