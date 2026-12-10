import { defineRule } from '@oxlint/plugins';
import messages from '#src/messages.json' with { type: 'json' };
import { readsNpmPackage } from '#src/features/no-partial-mock/lib/readsNpmPackage.ts';
import { mockCalls } from '#src/shared/features/mock-calls/lib/mockCalls.ts';

export const noPartialMock = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'A double is complete: no requireActual, importActual or automock of a src/ module.',
    },
    messages: {
      partialMock: messages.partialMock,
    },
    schema: [],
  },
  create(context) {
    return mockCalls(context, {
      onPartial(node, name) {
        if (readsNpmPackage(node, context.filename)) return;
        context.report({ node, messageId: 'partialMock', data: { name } });
      },
    });
  },
});
