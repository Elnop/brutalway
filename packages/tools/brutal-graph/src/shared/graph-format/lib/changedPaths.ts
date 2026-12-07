import type { ContentReader, Rename } from '#src/shared/graph-format/GraphTypes.ts';

export async function changedPaths(
  base: ContentReader,
  head: ContentReader,
  paths: string[],
  renames: Rename[],
): Promise<string[]> {
  const previous = new Map(renames.map((rename) => [rename.to, rename.from] as const));
  const verdicts = await Promise.all(
    paths.map(async (path) => {
      const before = await base.read(previous.get(path) ?? path);
      return before !== null && before !== (await head.read(path)) ? path : null;
    }),
  );
  return verdicts.filter((path) => path !== null).toSorted();
}
