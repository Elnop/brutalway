import { visitorKeys } from 'oxc-parser';
import type { Node, Program } from 'oxc-parser';

function isNode(value: unknown): value is Node {
  return typeof value === 'object' && value !== null && 'type' in value;
}

function childNodes(node: Node): Node[] {
  return (visitorKeys[node.type] ?? []).flatMap((key) => {
    const value: unknown = Reflect.get(node, key);
    return (Array.isArray(value) ? value : [value]).filter(isNode);
  });
}

function pushReversed(pending: Node[], children: Node[]): void {
  for (let index = children.length - 1; index >= 0; index -= 1) {
    const child = children[index];
    if (child !== undefined) {
      pending.push(child);
    }
  }
}

export function findNodes<Found>(program: Program, pick: (node: Node) => Found | null): Found[] {
  const found: Found[] = [];
  const pending: Node[] = [program];
  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    const picked = pick(node);
    if (picked !== null) {
      found.push(picked);
    }
    pushReversed(pending, childNodes(node));
  }
  return found;
}
