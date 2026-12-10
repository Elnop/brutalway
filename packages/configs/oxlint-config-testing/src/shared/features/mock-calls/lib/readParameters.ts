import type { ESTree } from '@oxlint/plugins';
import { readEntries } from '#src/shared/features/mock-calls/lib/readEntries.ts';
import type { MockCallHandlers } from '#src/shared/features/mock-calls/mockCallTypes.ts';

export function readParameters(fn: ESTree.Node, handlers: MockCallHandlers): void {
  if (fn.type !== 'FunctionExpression' && fn.type !== 'ArrowFunctionExpression') return;
  for (const parameter of fn.params) {
    readEntries(
      parameter.type === 'AssignmentPattern' ? parameter.left : parameter,
      'test',
      handlers,
    );
  }
}
