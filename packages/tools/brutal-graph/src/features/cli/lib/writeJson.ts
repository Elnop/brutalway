import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { reportFailure } from '#src/features/cli/lib/reportFailure.ts';
import { writeJsonGraph } from '#src/features/cli/lib/writeJsonGraph.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export async function writeJson(graph: Graph, file: string): Promise<number> {
  try {
    process.stdout.write(`${await writeJsonGraph(graph, file)}\n`);
    return 0;
  } catch (error) {
    return reportFailure(`cannot write ${file}: ${errorMessage(error)}`);
  }
}
