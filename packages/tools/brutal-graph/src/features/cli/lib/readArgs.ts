import { parseArgs } from 'node:util';
import type { CliArgs } from '#src/features/cli/CliTypes.ts';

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
    },
  });
}

export function readArgs(argv: string[]): CliArgs | { error: string } {
  try {
    const { values, positionals } = parseFlags(argv);
    const port = parsePort(values.port);
    if (typeof port === 'object') {
      return port;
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
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
