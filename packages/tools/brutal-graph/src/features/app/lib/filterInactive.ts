import type { Focus, ItemKey, StructNode, Structure } from '#src/features/app/AppTypes.ts';
import { leafKeysOf } from '#src/features/app/lib/leafKeysOf.ts';

function keptNodes(node: StructNode, lit: ReadonlySet<ItemKey>): StructNode[] {
  if (node.kind === 'dir' && node.open) {
    const children = node.children.flatMap((child) => keptNodes(child, lit));
    return children.length > 0 ? [{ ...node, children }] : [];
  }
  return lit.has(node.key) ? [node] : [];
}

export function filterInactive(structure: Structure, focus: Focus | null): Structure {
  if (focus === null) {
    return structure;
  }
  const root = {
    ...structure.root,
    children: structure.root.children.flatMap((child) => keptNodes(child, focus.lit)),
  };
  const leaves = new Set(leafKeysOf(root));
  return {
    cwd: structure.cwd,
    root,
    ext: structure.ext.filter((item) => focus.lit.has(item.key)),
    leafOf: new Map([...structure.leafOf].filter(([, key]) => leaves.has(key))),
    leaves: leaves.size,
  };
}
