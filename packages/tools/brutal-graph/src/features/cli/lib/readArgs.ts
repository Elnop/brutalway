import { parseArgs } from 'node:util';
import type { CliArgs, CompareSpec } from '#src/features/cli/CliTypes.ts';
import { ignoredFlags } from '#src/features/cli/lib/ignoredFlags.ts';
import { parseCompareSpec } from '#src/features/cli/lib/parseCompareSpec.ts';

const DEFAULT_PORT = 4321;
const MAX_PORT = 65535;

function parsePort(text: string | undefined): number | { error: string } {
  if (text === undefined) {
    return DEFAULT_PORT;
  }
  const port = Number(text);
  if (!/^\d+$/u.test(text) || port > MAX_PORT) {
    return { error: `--port expects an integer between 0 and ${MAX_PORT}, got "${text}"` };
  }
  return port;
}

function parseFlags(argv: string[]) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      port: { type: 'string' },
      'no-open': { type: 'boolean' },
      json: { type: 'string' },
      'embed-sources': { type: 'boolean' },
      compare: { type: 'string' },
    },
  });
}

function readCompare(text: string | undefined): CompareSpec | null | { error: string } {
  return text === undefined ? null : parseCompareSpec(text);
}

type Parsed = ReturnType<typeof parseFlags>;

function argsOf({ values, positionals }: Parsed): CliArgs | { error: string } {
  const port = parsePort(values.port);
  if (typeof port === 'object') {
    return port;
  }
  const compare = readCompare(values.compare);
  if (compare !== null && 'error' in compare) {
    return compare;
  }
  if (positionals.length > 1) {
    return { error: `expected at most one directory, got ${positionals.length}` };
  }
  return {
    dir: positionals[0] ?? '.',
    port,
    open: values['no-open'] !== true,
    json: values.json ?? null,
    embedSources: values['embed-sources'] === true,
    compare,
    ignoredWithCompare: ignoredFlags(values),
  };
}

export function readArgs(argv: string[]): CliArgs | { error: string } {
  try {
    return argsOf(parseFlags(argv));
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
