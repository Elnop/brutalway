import type { ESTree, Visitor } from '@oxlint/plugins';
import type { MockCollection } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function collectExpressions(collection: MockCollection): Visitor {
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
  };
}
