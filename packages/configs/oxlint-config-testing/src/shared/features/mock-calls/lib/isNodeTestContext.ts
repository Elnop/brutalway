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
  if (definition?.type !== 'Parameter' || definition.name.parent !== definition.node) return false;
  const call = definition.node.parent;
  if (call?.type !== 'CallExpression') return false;
  const root = rootOf(call.callee);
  return root.type === 'Identifier' && isNodeTestContext(root, bindings, depth + 1);
}

function aliasesContext(variable: Variable, bindings: MockBindings, depth: number): boolean {
  const [definition] = variable.defs;
  if (definition?.type !== 'Variable' || definition.node.type !== 'VariableDeclarator') {
    return false;
  }
  const { id, init } = definition.node;
  return id === definition.name && init?.type === 'Identifier'
    ? isNodeTestContext(init, bindings, depth + 1)
    : false;
}

export function isNodeTestContext(node: ESTree.Node, bindings: MockBindings, depth = 0): boolean {
  const variable = bindings.references.get(node.start)?.resolved;
  if (variable === null || variable === undefined || depth > MAX_SUBTEST_DEPTH) return false;
  return (
    isNodeTestImport(variable) ||
    runsCallback(variable, bindings, depth) ||
    aliasesContext(variable, bindings, depth)
  );
}
