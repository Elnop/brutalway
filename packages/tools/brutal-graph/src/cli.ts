#!/usr/bin/env node
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeRepo } from '#src/features/analysis/lib/analyzeRepo.ts';
import type { Analyze, CliArgs } from '#src/features/cli/CliTypes.ts';
import { compareToJson } from '#src/features/cli/lib/compareToJson.ts';
import { comparisonContext } from '#src/features/cli/lib/comparisonContext.ts';
import { isDirectory } from '#src/features/cli/lib/isDirectory.ts';
import { nodeSourceFs } from '#src/features/cli/lib/nodeSourceFs.ts';
import { readArgs } from '#src/features/cli/lib/readArgs.ts';
import { readToolVersion } from '#src/features/cli/lib/readToolVersion.ts';
import { reportFailure } from '#src/features/cli/lib/reportFailure.ts';
import { serveSession } from '#src/features/cli/lib/serveSession.ts';
import { validateCompareSpec } from '#src/features/cli/lib/validateCompareSpec.ts';
import { writeJson } from '#src/features/cli/lib/writeJson.ts';

const UI_DIR = fileURLToPath(new URL('ui', import.meta.url));

function analyzerOf(root: string, toolVersion: string): Analyze {
  return function analyze(fs, commit) {
    return analyzeRepo(fs, { label: basename(root), toolVersion, commit });
  };
}

async function serveRoot(root: string, args: CliArgs, analyze: Analyze): Promise<number> {
  const fs = await nodeSourceFs(root);
  const graph = await analyzeRepo(fs, {
    label: basename(root),
    toolVersion: await readToolVersion(),
    embedSources: args.embedSources,
  });
  if (args.json !== null) {
    return writeJson(graph, args.json);
  }
  const comparison = await comparisonContext(root, analyze);
  const options = { graph, fs, uiDir: UI_DIR, port: args.port };
  return serveSession({ ...options, ...(comparison === undefined ? {} : { comparison }) }, args);
}

async function run(root: string, args: CliArgs): Promise<number> {
  const analyze = analyzerOf(root, await readToolVersion());
  if (args.compare !== null && args.json !== null) {
    return compareToJson(root, { ...args, compare: args.compare, json: args.json }, analyze);
  }
  const invalid = args.compare === null ? null : await validateCompareSpec(root, args.compare);
  if (invalid === null) {
    return serveRoot(root, args, analyze);
  }
  reportFailure(invalid.error);
  return 2;
}

async function main(argv: string[]): Promise<number> {
  const args = readArgs(argv);
  if ('error' in args) {
    process.stderr.write(`${args.error}\n`);
    return 2;
  }
  const root = resolve(args.dir);
  return (await isDirectory(root)) ? run(root, args) : reportFailure(`${root} is not a directory`);
}

process.exitCode = await main(process.argv.slice(2));
