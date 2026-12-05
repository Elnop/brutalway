import type { Nodes } from 'mdast';

export function urlNodes(node: Nodes): Nodes[] {
  const own =
    node.type === 'link' || node.type === 'image' || node.type === 'definition' ? [node] : [];
  return 'children' in node ? [...own, ...node.children.flatMap((child) => urlNodes(child))] : own;
}
