import { TREE_INDENT, TREE_STEP } from '#src/features/app/configs/AppConfig.ts';
import type { TreeEntry, TreeRow, ViewAction } from '#src/features/app/AppTypes.ts';
import { lastSegment } from '#src/features/app/lib/lastSegment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function dirAction(row: TreeRow): ViewAction {
  return row.isCwd ? { type: 'toggleTreeDir', path: row.path } : { type: 'go', cwd: row.path };
}

function dirEntry(row: TreeRow): TreeEntry {
  return {
    key: `d:${row.path}`,
    label: `${lastSegment(row.path)}/`,
    title: row.path,
    indent: TREE_INDENT + row.depth * TREE_STEP,
    caret: row.open ? '▾' : '▸',
    expanded: row.open,
    swatch: null,
    tone: row.isCwd ? 'cwd' : 'plain',
    action: dirAction(row),
  };
}

function fileEntry(graph: Graph, row: TreeRow, file: number): TreeEntry {
  const role = graph.files[file]?.role;
  return {
    key: `f:${file}`,
    label: lastSegment(row.path),
    title: row.path,
    indent: TREE_INDENT + row.depth * TREE_STEP,
    caret: '',
    expanded: null,
    swatch: role === undefined ? null : `bg-role-${role}`,
    tone: row.isSelected ? 'selected' : 'plain',
    action: { type: 'revealFile', file },
  };
}

export function treeEntries(graph: Graph, rows: TreeRow[]): TreeEntry[] {
  return rows.map((row) =>
    row.kind === 'file' && row.file !== null ? fileEntry(graph, row, row.file) : dirEntry(row),
  );
}
