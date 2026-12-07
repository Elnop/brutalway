import { writeFile } from 'node:fs/promises';
import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

export async function writeJsonDiff(diff: GraphDiff, file: string): Promise<void> {
  await writeFile(file, JSON.stringify(diff));
}
