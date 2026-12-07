import type { DocEntry, DocSource } from '@/features/docs/DocsTypes.ts';
import { docTitle } from '@/features/docs/lib/docTitle.ts';

function orderRank(order: string[], path: string): number {
  const rank = order.findIndex((prefix) => path.startsWith(prefix));
  return rank === -1 ? order.length : rank;
}

export function sourceEntries(source: DocSource, folderPaths: string[]): DocEntry[] {
  const paths = [
    ...source.files,
    ...folderPaths,
    ...(source.roadmap === undefined ? [] : [source.roadmap]),
    ...(source.changelog === undefined ? [] : [source.changelog]),
  ];
  const { order } = source;
  const ordered =
    order === undefined
      ? paths
      : Array.from({ length: order.length + 1 }, (_, rank) =>
          paths.filter((path) => orderRank(order, path) === rank),
        ).flat();
  return ordered.map((path) => ({ sourceKey: source.key, path, title: docTitle(path) }));
}
