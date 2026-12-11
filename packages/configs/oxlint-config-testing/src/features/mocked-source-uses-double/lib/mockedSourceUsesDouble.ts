import { defineRule } from '@oxlint/plugins';
import { namespaceImports } from '#src/features/mocked-source-uses-double/lib/namespaceImports.ts';
import { reportMockCall } from '#src/features/mocked-source-uses-double/lib/reportMockCall.ts';
import messages from '#src/messages.json' with { type: 'json' };
import { mockCalls } from '#src/shared/features/mock-calls/lib/mockCalls.ts';

export const mockedSourceUsesDouble = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'A mock of a src module returns the double of test/support/mocks.' },
    messages: {
      notDouble: messages.notDouble,
      notDoubleJest: messages.notDoubleJest,
      nodeExports: messages.nodeExports,
      nonLiteralSpecifier: messages.nonLiteralSpecifier,
      unrecognizedSpelling: messages.unrecognizedSpelling,
      runnerModuleReach: messages.runnerModuleReach,
    },
    schema: [],
  },
  create(context) {
    let imports = new Map<string, string | undefined>();
    return {
      Program(program) {
        imports = namespaceImports(program);
      },
      ...mockCalls(context, {
        onMock(mockCall) {
          reportMockCall(context, imports, mockCall);
        },
        onRunnerReach(node) {
          context.report({ node, messageId: 'runnerModuleReach' });
        },
        onIndirectMock(node, name) {
          context.report({ node, messageId: 'unrecognizedSpelling', data: { name } });
        },
      }),
    };
  },
});
