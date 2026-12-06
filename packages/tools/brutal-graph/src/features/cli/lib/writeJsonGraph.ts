import { writeFile } from 'node:fs/promises';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export async function writeJsonGraph(graph: Graph, file: string): Promise<string> {
  await writeFile(file, JSON.stringify(graph));
  return `${graph.files.length} files, ${graph.edges.length} edges → ${file}`;
}
