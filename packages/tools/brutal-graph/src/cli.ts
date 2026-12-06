#!/usr/bin/env node
import { stat } from 'node:fs/promises';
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

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function fail(message: string): number {
  process.stderr.write(`brutal-graph: ${message}\n`);
  return 1;
}

async function isDirectory(path: string): Promise<boolean> {
  return stat(path).then(
    (found) => found.isDirectory(),
    () => false,
  );
}

async function startServer(graph: Graph, fs: SourceFs, port: number) {
  const uiDir = fileURLToPath(new URL('ui', import.meta.url));
  try {
    return await serveGraph({ graph, fs, uiDir, port });
  } catch (error) {
    fail(messageOf(error));
    return null;
  }
}

async function writeJson(graph: Graph, file: string): Promise<number> {
  try {
    process.stdout.write(`${await writeJsonGraph(graph, file)}\n`);
    return 0;
  } catch (error) {
    return fail(`cannot write ${file}: ${messageOf(error)}`);
  }
}

async function serve(graph: Graph, fs: SourceFs, args: CliArgs): Promise<number> {
  const served = await startServer(graph, fs, args.port);
  if (served === null) {
    return 1;
  }
  process.stdout.write(`${served.url}\n`);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => void served.close());
  }
  if (args.open) {
    openBrowser(served.url);
  }
  return 0;
}

async function main(argv: string[]): Promise<number> {
  const args = readArgs(argv);
  if ('error' in args) {
    process.stderr.write(`${args.error}\n`);
    return 2;
  }
  const root = resolve(args.dir);
  if (!(await isDirectory(root))) {
    return fail(`${root} is not a directory`);
  }
  const fs = await nodeSourceFs(root);
  const graph = await analyzeRepo(fs, {
    label: basename(root),
    toolVersion: await readToolVersion(),
    embedSources: args.embedSources,
  });
  if (args.json !== null) {
    return writeJson(graph, args.json);
  }
  return serve(graph, fs, args);
}

process.exitCode = await main(process.argv.slice(2));
