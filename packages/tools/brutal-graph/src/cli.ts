#!/usr/bin/env node
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CliArgs, CompareSpec } from '#src/features/cli/CliTypes.ts';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import { compareStates } from '#src/features/cli/lib/compareStates.ts';
import { diffSummary } from '#src/features/cli/lib/diffSummary.ts';
import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { isDirectory } from '#src/features/cli/lib/isDirectory.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';
import { openBrowser } from '#src/features/cli/lib/openBrowser.ts';
import { readArgs } from '#src/features/cli/lib/readArgs.ts';
import { readToolVersion } from '#src/features/cli/lib/readToolVersion.ts';
import { reportFailure } from '#src/features/cli/lib/reportFailure.ts';
import { serveGraph } from '#src/features/cli/lib/serveGraph.ts';
import { writeJsonDiff } from '#src/features/cli/lib/writeJsonDiff.ts';
import { writeJsonGraph } from '#src/features/cli/lib/writeJsonGraph.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';

async function startServer(graph: Graph, fs: SourceFs, port: number) {
  const uiDir = fileURLToPath(new URL('ui', import.meta.url));
  try {
    return await serveGraph({ graph, fs, uiDir, port });
  } catch (error) {
    reportFailure(errorMessage(error));
    return null;
  }
}

async function writeJson(graph: Graph, file: string): Promise<number> {
  try {
    process.stdout.write(`${await writeJsonGraph(graph, file)}\n`);
    return 0;
  } catch (error) {
    return reportFailure(`cannot write ${file}: ${errorMessage(error)}`);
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

async function compare(root: string, args: CliArgs & { compare: CompareSpec }): Promise<number> {
  const toolVersion = await readToolVersion();
  function analyze(fs: SourceFs, commit: string | null) {
    return analyzeRepo(fs, { label: basename(root), toolVersion, commit });
  }
  const compared = await compareStates(root, args.compare, analyze);
  if ('error' in compared) {
    reportFailure(compared.error);
    return 2;
  }
  const { diff } = compared;
  if (args.ignoredWithCompare.length > 0) {
    reportFailure(`${args.ignoredWithCompare.join(', ')} ignored with --compare`);
  }
  if (args.json === null) {
    process.stdout.write(`${diffSummary(diff)}\n`);
    return 0;
  }
  try {
    await writeJsonDiff(diff, args.json);
    return 0;
  } catch (error) {
    return reportFailure(`cannot write ${args.json}: ${errorMessage(error)}`);
  }
}

async function main(argv: string[]): Promise<number> {
  const args = readArgs(argv);
  if ('error' in args) {
    process.stderr.write(`${args.error}\n`);
    return 2;
  }
  const root = resolve(args.dir);
  if (!(await isDirectory(root))) {
    return reportFailure(`${root} is not a directory`);
  }
  if (args.compare !== null) {
    return compare(root, { ...args, compare: args.compare });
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
