#!/usr/bin/env node
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CliArgs } from '#src/features/cli/CliTypes.ts';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';
import { openBrowser } from '#src/features/cli/lib/openBrowser.ts';
import { readArgs } from '#src/features/cli/lib/readArgs.ts';
import { readToolVersion } from '#src/features/cli/lib/readToolVersion.ts';
import { serveGraph } from '#src/features/cli/lib/serveGraph.ts';
import { writeJsonGraph } from '#src/features/cli/lib/writeJsonGraph.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

async function serve(graph: Graph, fs: SourceFs, args: CliArgs): Promise<void> {
  const uiDir = fileURLToPath(new URL('ui', import.meta.url));
  const served = await serveGraph({ graph, fs, uiDir, port: args.port });
  process.stdout.write(`${served.url}\n`);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => void served.close());
  }
  if (args.open) {
    openBrowser(served.url);
  }
}

async function main(argv: string[]): Promise<number> {
  const args = readArgs(argv);
  if ('error' in args) {
    process.stderr.write(`${args.error}\n`);
    return 2;
  }
  const root = resolve(args.dir);
  const fs = await nodeSourceFs(root);
  const graph = await analyzeRepo(fs, {
    label: basename(root),
    toolVersion: await readToolVersion(),
    embedSources: args.embedSources,
  });
  if (args.json !== null) {
    process.stdout.write(`${await writeJsonGraph(graph, args.json)}\n`);
    return 0;
  }
  await serve(graph, fs, args);
  return 0;
}

process.exitCode = await main(process.argv.slice(2));
