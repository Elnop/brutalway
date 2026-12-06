import type { Graph, GraphFile, Lang } from '#src/shared/graph-format/GraphTypes.ts';

const TEST_PATH = /(^|\/)(test|tests|__tests__)\/|\.(test|spec)\.[cm]?[jt]sx?$/u;

function langOf(path: string): Lang {
  const extension = path.slice(path.lastIndexOf('.') + 1);
  if (extension === 'tsx' || extension === 'jsx' || extension === 'css' || extension === 'js') {
    return extension;
  }
  return 'ts';
}

function fileOf(path: string): GraphFile {
  return { path, role: TEST_PATH.test(path) ? 'test' : 'module', lang: langOf(path), size: 1 };
}

export function syntheticGraph(paths: string[], edges: Array<[string, string]>): Graph {
  return {
    formatVersion: '1.0',
    tool: { name: 'brutal-graph', version: '0.0.0' },
    createdAt: '2026-01-01T00:00:00.000Z',
    repo: { label: 'synthetic', url: null, commit: null },
    projects: [{ path: '', name: null }],
    files: paths.map(fileOf),
    edges: edges.map(([from, to]) => ({
      from: paths.indexOf(from),
      to: paths.indexOf(to),
      kind: 'static',
      cycle: false,
    })),
    externals: [],
    unresolved: 0,
  };
}
