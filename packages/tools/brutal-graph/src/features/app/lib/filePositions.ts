import type { FilePositions } from '#src/features/app/AppTypes.ts';
import type { GraphFile } from '#src/shared/graph-format/GraphTypes.ts';

export function positionsOf(files: GraphFile[]): FilePositions {
  return new Map(files.map((file, position) => [file.path, position] as const));
}

export function indexesOf(positions: FilePositions, paths: string[]): number[] {
  return paths.flatMap((path) => positions.get(path) ?? []);
}
