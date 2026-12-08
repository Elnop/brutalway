import { BUDGET } from '#src/features/app/configs/AppConfig.ts';
import type {
  FolderIndex,
  ItemKey,
  OpenDir,
  StructNode,
  Structure,
  StructureScope,
  StructureDraft,
} from '#src/features/app/AppTypes.ts';
import { depNodes } from '#src/features/app/lib/depNodes.ts';
import { openFolders } from '#src/features/app/lib/openFolders.ts';
import { outsideItems } from '#src/features/app/lib/outsideItems.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function coverFiles(draft: StructureDraft, path: string, key: ItemKey): void {
  const entry = draft.index.dirs.get(path);
  for (const file of entry?.files ?? []) {
    draft.leafOf.set(file, key);
  }
  for (const child of entry?.dirs ?? []) {
    coverFiles(draft, child, key);
  }
}

function fileNode(draft: StructureDraft, file: number): StructNode {
  const key = `f:${file}`;
  draft.leafOf.set(file, key);
  return { kind: 'file', key, file };
}

function dirNode(draft: StructureDraft, path: string): StructNode {
  if (draft.open.has(path)) {
    return openDirNode(draft, path);
  }
  const key = `d:${path}`;
  const entry = draft.index.dirs.get(path);
  coverFiles(draft, path, key);
  return {
    kind: 'dir',
    key,
    path,
    open: false,
    files: entry?.totalFiles ?? 0,
    dirs: entry?.dirs.length ?? 0,
  };
}

function openDirNode(draft: StructureDraft, path: string): OpenDir {
  const entry = draft.index.dirs.get(path);
  const paths = draft.graph.files;
  const files = (entry?.files ?? []).toSorted((left, right) =>
    (paths[left]?.path ?? '').localeCompare(paths[right]?.path ?? ''),
  );
  return {
    kind: 'dir',
    key: `d:${path}`,
    path,
    open: true,
    children: [
      ...(entry?.dirs ?? []).map((child) => dirNode(draft, child)),
      ...files.map((file) => fileNode(draft, file)),
    ],
  };
}

export function buildStructure(graph: Graph, index: FolderIndex, scope: StructureScope): Structure {
  const walk = openFolders(
    {
      index,
      overrides: scope.overrides,
      budget: scope.budget ?? BUDGET,
      open: new Set(),
      leaves: 0,
    },
    scope.cwd,
  );
  const draft: StructureDraft = { graph, index, open: walk.open, leafOf: new Map() };
  const root = openDirNode(draft, scope.cwd);
  const ext = outsideItems(graph, index, scope.cwd);
  const deps = depNodes(graph, draft.leafOf, scope.deps ?? []);
  return {
    cwd: scope.cwd,
    root,
    ext,
    deps,
    depByKey: new Map(deps.map((dep) => [dep.key, dep])),
    leafOf: draft.leafOf,
    leaves: walk.leaves,
  };
}
