import type { ChangesModel } from '#src/features/app/AppTypes.ts';
import { pathComparator } from '#src/features/app/lib/pathComparator.ts';

export function sortedUnique(model: ChangesModel, files: number[]): number[] {
  return [...new Set(files)].toSorted(pathComparator(model.graph));
}

export function sourcesOf(model: ChangesModel, positions: ReadonlySet<number>): number[] {
  const froms = [...positions].flatMap((position) => model.graph.edges[position]?.from ?? []);
  return sortedUnique(model, froms);
}
