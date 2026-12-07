import type { GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';
import type { ExternalUse } from '#test/support/lib/ExternalsTypes.ts';

export const REACT: GraphExternal = { id: 'package:react', kind: 'package', name: 'react' };
export const NODE_FS: GraphExternal = { id: 'builtin:node:fs', kind: 'builtin', name: 'node:fs' };
export const GITHUB: GraphExternal = {
  id: 'http:api.github.com',
  kind: 'http',
  name: 'api.github.com',
  scope: 'remote',
};
export const OWN_API: GraphExternal = {
  id: 'http:/api',
  kind: 'http',
  name: '/api',
  scope: 'same-origin',
};
export const UNKNOWN_TARGET: GraphExternal = {
  id: 'http:?',
  kind: 'http',
  name: '?',
  scope: 'unknown',
};

export const SAMPLE_PATHS = ['main.ts', 'lib/a.ts', 'lib/b.ts', 'lib/a.test.ts'];

export const SAMPLE_USES: ExternalUse[] = [
  {
    file: 'main.ts',
    external: 'package:react',
    locations: [{ line: 1, column: 22, target: 'react' }],
  },
  {
    file: 'main.ts',
    external: 'http:/api',
    kind: 'call',
    locations: [{ line: 5, column: 1, target: '/api/users/:id' }],
  },
  { file: 'lib/a.ts', external: 'package:react' },
  {
    file: 'lib/a.ts',
    external: 'http:api.github.com',
    kind: 'call',
    locations: [{ line: 8, column: 3, target: '/repos/:owner/:repo' }],
  },
  { file: 'lib/b.ts', external: 'package:react' },
  {
    file: 'lib/b.ts',
    external: 'builtin:node:fs',
    locations: [{ line: 2, column: 20, target: 'node:fs' }],
  },
  { file: 'lib/b.ts', external: 'http:?', kind: 'call', locations: [{ line: 4, column: 2 }] },
  { file: 'lib/a.test.ts', external: 'package:react' },
];
