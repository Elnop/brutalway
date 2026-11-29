import { defineRule } from '@oxlint/plugins';
import type { ESTree } from '@oxlint/plugins';
import messages from '#src/messages.json' with { type: 'json' };

function resolvesWithZod(options: ESTree.Node | undefined): boolean {
  if (options?.type !== 'ObjectExpression') return false;
  return options.properties.some(
    (property) =>
      property.type === 'Property' &&
      property.key.type === 'Identifier' &&
      property.key.name === 'resolver' &&
      property.value.type === 'CallExpression' &&
      property.value.callee.type === 'Identifier' &&
      property.value.callee.name === 'zodResolver',
  );
}

export const zodResolver = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Every useForm validates through zodResolver.' },
    messages: {
      noSchema: messages.noSchema,
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(call) {
        if (
          call.callee.type !== 'Identifier' ||
          call.callee.name !== 'useForm' ||
          resolvesWithZod(call.arguments[0])
        ) {
          return;
        }
        context.report({ node: call, messageId: 'noSchema' });
      },
    };
  },
});
