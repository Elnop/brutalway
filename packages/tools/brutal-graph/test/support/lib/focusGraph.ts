import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

function ringPaths(size: number): string[] {
  return Array.from({ length: size }, (_, index) => `ring/f${String(index).padStart(3, '0')}.ts`);
}

export function ringGraph(size: number): Graph {
  const paths = ringPaths(size);
  const edges = paths.map((path, index): [string, string] => [
    path,
    paths[(index + 1) % size] ?? path,
  ]);
  return cyclicGraph(paths, edges);
}

export function twoFile(): Graph {
  return cyclicGraph(
    ['src/a.ts', 'src/b.ts'],
    [
      ['src/a.ts', 'src/b.ts'],
      ['src/b.ts', 'src/a.ts'],
    ],
  );
}

export function selfLoop(): Graph {
  return cyclicGraph(['src/a.ts'], [['src/a.ts', 'src/a.ts']]);
}

export function testOnly(): Graph {
  return cyclicGraph(
    ['src/a.ts', 'src/t.test.ts'],
    [
      ['src/a.ts', 'src/t.test.ts'],
      ['src/t.test.ts', 'src/a.ts'],
    ],
  );
}
