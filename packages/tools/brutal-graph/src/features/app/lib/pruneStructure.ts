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
  const leafOf = new Map([...structure.leafOf].filter(([, key]) => leaves.has(key)));
  const deps = structure.deps.filter(kept).flatMap((dep) => {
    const files = dep.files.filter((file) => leafOf.has(file));
    return files.length === 0 ? [] : [{ ...dep, files }];
  });
  return {
    cwd: structure.cwd,
    root,
    ext: structure.ext.filter(kept),
    deps,
    depByKey: new Map(deps.map((dep) => [dep.key, dep])),
    leafOf,
    leaves: leaves.size,
  };
}
