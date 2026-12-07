import type { OpenDir, StructNode, Structure } from '#src/features/app/AppTypes.ts';
import { leafKeysOf } from '#src/features/app/lib/leafKeysOf.ts';

type Kept = (node: Exclude<StructNode, OpenDir>) => boolean;

function keptNodes(node: StructNode, kept: Kept): StructNode[] {
  if (node.kind === 'dir' && node.open) {
    const children = node.children.flatMap((child) => keptNodes(child, kept));
    return children.length > 0 ? [{ ...node, children }] : [];
  }
  return kept(node) ? [node] : [];
}

export function pruneStructure(structure: Structure, kept: Kept): Structure {
  const root = {
    ...structure.root,
    children: structure.root.children.flatMap((child) => keptNodes(child, kept)),
  };
  const leaves = new Set(leafKeysOf(root));
  return {
    cwd: structure.cwd,
    root,
    ext: structure.ext.filter(kept),
    deps: structure.deps.filter(kept),
    leafOf: new Map([...structure.leafOf].filter(([, key]) => leaves.has(key))),
    leaves: leaves.size,
  };
}
