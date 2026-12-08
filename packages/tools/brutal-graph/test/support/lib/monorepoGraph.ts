import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

const PATHS = [
  'src/a b,c.ts',
  'src/b.ts',
  'src/c.ts',
  'ui/x.ts',
  'ui/y.ts',
  'solo/z.ts',
  'pkg/s.ts',
  'pkg/t.test.ts',
];

export function monorepoGraph(): Graph {
  return cyclicGraph(PATHS, [
    ['src/a b,c.ts', 'src/b.ts'],
    ['src/b.ts', 'src/c.ts'],
    ['src/c.ts', 'src/a b,c.ts'],
    ['ui/x.ts', 'ui/y.ts'],
    ['ui/y.ts', 'ui/x.ts'],
    ['solo/z.ts', 'ui/x.ts'],
    ['pkg/s.ts', 'pkg/t.test.ts'],
    ['pkg/t.test.ts', 'pkg/s.ts'],
  ]);
}
