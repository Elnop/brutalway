import type { ESTree, Variable } from '@oxlint/plugins';
import type { MockBindings } from '#src/shared/features/mock-calls/mockCallTypes.ts';

const MAX_SUBTEST_DEPTH = 5;

function isNodeTestImport(variable: Variable): boolean {
  return variable.defs.some(
    ({ type, parent }) =>
      type === 'ImportBinding' &&
      parent?.type === 'ImportDeclaration' &&
      parent.source.value === 'node:test',
  );
}

function rootOf(callee: ESTree.Node): ESTree.Node {
  return callee.type === 'MemberExpression' ? rootOf(callee.object) : callee;
}

function runsCallback(variable: Variable, bindings: MockBindings, depth: number): boolean {
  const [definition] = variable.defs;
  if (definition?.type !== 'Parameter') return false;
  const call = definition.node.parent;
  if (call?.type !== 'CallExpression') return false;
  const root = rootOf(call.callee);
  return root.type === 'Identifier' && isNodeTestContext(root, bindings, depth + 1);
}

export function isNodeTestContext(node: ESTree.Node, bindings: MockBindings, depth = 0): boolean {
  const variable = bindings.references.get(node.start)?.resolved;
  if (variable === null || variable === undefined || depth > MAX_SUBTEST_DEPTH) return false;
  return isNodeTestImport(variable) || runsCallback(variable, bindings, depth);
}
