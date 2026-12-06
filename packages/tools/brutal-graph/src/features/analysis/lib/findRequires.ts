import { visitorKeys } from 'oxc-parser';
import type { Node, Program } from 'oxc-parser';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

function isNode(value: unknown): value is Node {
  return typeof value === 'object' && value !== null && 'type' in value;
}

function childNodes(node: Node): Node[] {
  return (visitorKeys[node.type] ?? []).flatMap((key) => {
    const value: unknown = Reflect.get(node, key);
    return (Array.isArray(value) ? value : [value]).filter(isNode);
  });
}

function requiredSpecifier(node: Node): string | null {
  if (node.type !== 'CallExpression') {
    return null;
  }
  const [argument] = node.arguments;
  if (
    node.callee.type === 'Identifier' &&
    node.callee.name === 'require' &&
    argument?.type === 'Literal' &&
    typeof argument.value === 'string'
  ) {
    return argument.value;
  }
  return null;
}

function pushReversed(pending: Node[], children: Node[]): void {
  for (let index = children.length - 1; index >= 0; index -= 1) {
    const child = children[index];
    if (child !== undefined) {
      pending.push(child);
    }
  }
}

export function findRequires(program: Program): RawImport[] {
  const requires: RawImport[] = [];
  const pending: Node[] = [program];
  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    const specifier = requiredSpecifier(node);
    if (specifier !== null) {
      requires.push({ specifier, kind: 'require' });
    }
    pushReversed(pending, childNodes(node));
  }
  return requires;
}
