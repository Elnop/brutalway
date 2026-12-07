import type { ComparedFile, GithubSide } from '#src/features/github-source/GithubSourceTypes.ts';

function reuseSources(files: ComparedFile[]): Map<string, string | null> {
  return new Map(
    files.map((file) => {
      const untouchedRename = file.status === 'renamed' && file.changes === 0;
      return [file.filename, untouchedRename ? file.previous : null] as const;
    }),
  );
}

export async function reusedContents(
  paths: string[],
  files: ComparedFile[],
  base: GithubSide,
): Promise<Record<string, string>> {
  const sources = reuseSources(files);
  const reused = await Promise.all(
    paths.map(async (path) => {
      const source = sources.has(path) ? (sources.get(path) ?? null) : path;
      return [path, source === null ? null : await base.fs.read(source)] as const;
    }),
  );
  return Object.fromEntries(reused.filter((entry): entry is [string, string] => entry[1] !== null));
}
