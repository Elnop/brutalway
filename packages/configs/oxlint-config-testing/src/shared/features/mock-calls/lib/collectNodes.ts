import type { ESTree, Visitor } from '@oxlint/plugins';
import type { MockCollection } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function collectNodes(collection: MockCollection): Visitor {
  return {
    ImportExpression(node: ESTree.ImportExpression) {
      collection.imports.push(node);
    },
    CallExpression(node: ESTree.CallExpression) {
      collection.calls.push(node);
    },
    MemberExpression(node: ESTree.MemberExpression) {
      collection.members.push(node);
    },
    Identifier(node: ESTree.IdentifierReference) {
      collection.identifiers.set(node.start, node);
    },
    VariableDeclarator(node: ESTree.VariableDeclarator) {
      collection.declarators.push(node);
    },
    AssignmentExpression(node: ESTree.AssignmentExpression) {
      collection.assignments.push(node);
    },
  };
}
