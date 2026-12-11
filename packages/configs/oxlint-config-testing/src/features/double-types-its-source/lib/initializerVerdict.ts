import type { ESTree } from '@oxlint/plugins';
import type {
  DoubleMessageId,
  ExportContext,
} from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import { runnerOfMockCall } from '#src/features/double-types-its-source/lib/runnerOfMockCall.ts';
import { typeVerdict } from '#src/features/double-types-its-source/lib/typeVerdict.ts';

function withoutParentheses(node: ESTree.Node): ESTree.Node {
  return node.type === 'ParenthesizedExpression' ? withoutParentheses(node.expression) : node;
}

function mockCallVerdict(
  call: ESTree.CallExpression,
  name: string,
  context: ExportContext,
): DoubleMessageId | undefined {
  const [typeArgument] = call.typeArguments?.params ?? [];
  if (typeArgument === undefined || call.typeArguments?.params.length !== 1) return undefined;
  return typeVerdict(typeArgument, context.real, name);
}

export function initializerVerdict(
  init: ESTree.Node,
  name: string,
  context: ExportContext,
): DoubleMessageId | undefined {
  const node = withoutParentheses(init);
  if (node.type === 'TSAsExpression' || node.type === 'TSTypeAssertion') return 'castExport';
  if (node.type === 'TSSatisfiesExpression') {
    return typeVerdict(node.typeAnnotation, context.real, name);
  }
  if (node.type === 'CallExpression' && runnerOfMockCall(node, context.runners.known)) {
    return mockCallVerdict(node, name, context);
  }
  return 'untypedExport';
}
