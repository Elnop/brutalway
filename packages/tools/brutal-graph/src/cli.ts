#!/usr/bin/env node
import { basename, resolve } from 'node:path';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';
import { readArgs } from '#src/features/cli/lib/readArgs.ts';
import { readToolVersion } from '#src/features/cli/lib/readToolVersion.ts';
import { writeJsonGraph } from '#src/features/cli/lib/writeJsonGraph.ts';

async function main(argv: string[]): Promise<number> {
  const args = readArgs(argv);
  if ('error' in args) {
    process.stderr.write(`${args.error}\n`);
    return 2;
  }
  if (args.json === null) {
    process.stderr.write('serve mode arrives in Task 15\n');
    return 1;
  }
  const root = resolve(args.dir);
  const graph = await analyzeRepo(await nodeSourceFs(root), {
    label: basename(root),
    toolVersion: await readToolVersion(),
    embedSources: args.embedSources,
  });
  process.stdout.write(`${await writeJsonGraph(graph, args.json)}\n`);
  return 0;
}

process.exitCode = await main(process.argv.slice(2));
