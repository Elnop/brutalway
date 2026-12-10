import type { ESTree } from '@oxlint/plugins';
import { literalText } from '#src/shared/features/literal-text/literalText.ts';
import { srcPathOf } from '#src/shared/features/src-path/lib/srcPathOf.ts';
import { outerOf } from '#src/shared/features/mock-calls/lib/outerOf.ts';

export function readsNpmPackage(node: ESTree.Node, filename: string): boolean {
  if (node.type !== 'MemberExpression') return false;
  const outer = outerOf(node);
  const { parent } = outer;
  if (parent?.type !== 'CallExpression' || parent.callee !== outer) return false;
  const [first] = parent.arguments;
  const specifier = first === undefined ? undefined : literalText(first);
  return specifier !== undefined && srcPathOf(specifier, filename) === undefined;
}
