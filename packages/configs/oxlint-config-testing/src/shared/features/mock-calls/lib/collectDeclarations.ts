import type { ESTree, Visitor } from '@oxlint/plugins';
import type { MockCollection } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function collectDeclarations(collection: MockCollection): Visitor {
  return {
    FunctionExpression(node: ESTree.Function) {
      collection.functions.push(node);
    },
    ArrowFunctionExpression(node: ESTree.ArrowFunctionExpression) {
      collection.functions.push(node);
    },
    VariableDeclarator(node: ESTree.VariableDeclarator) {
      collection.declarators.push(node);
    },
    AssignmentExpression(node: ESTree.AssignmentExpression) {
      collection.assignments.push(node);
    },
  };
}
