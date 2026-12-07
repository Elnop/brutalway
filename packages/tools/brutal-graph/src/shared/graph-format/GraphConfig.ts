export const FORMAT_VERSION = '2.0';
export const SUPPORTED_MAJORS: number[] = [1, 2];
export const ROLES: string[] = [
  'entry',
  'component',
  'hook',
  'module',
  'types',
  'config',
  'style',
  'content',
  'test',
];
export const LANGS: string[] = ['ts', 'tsx', 'js', 'jsx', 'css'];
export const IMPORT_KINDS: string[] = ['static', 'dynamic', 'require', 'reexport', 'type', 'css'];
export const BUILTIN_MODULES: Set<string> = new Set([
  'assert',
  'async_hooks',
  'buffer',
  'child_process',
  'cluster',
  'console',
  'constants',
  'crypto',
  'dgram',
  'diagnostics_channel',
  'dns',
  'domain',
  'events',
  'fs',
  'http',
  'http2',
  'https',
  'inspector',
  'module',
  'net',
  'os',
  'path',
  'perf_hooks',
  'process',
  'punycode',
  'querystring',
  'readline',
  'repl',
  'stream',
  'string_decoder',
  'sys',
  'timers',
  'tls',
  'trace_events',
  'tty',
  'url',
  'util',
  'v8',
  'vm',
  'wasi',
  'worker_threads',
  'zlib',
]);
export const NODE_PREFIX = 'node:';

export const DIFF_FORMAT_VERSION = '1.0';

export const SOURCE_KEYS: readonly string[] = ['pr', 'base', 'head', 'commit'];
export const MAX_REF_LENGTH = 200;
