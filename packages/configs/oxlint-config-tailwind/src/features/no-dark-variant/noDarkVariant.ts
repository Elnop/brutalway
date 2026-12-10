import { defineRule } from '@oxlint/plugins';
import messages from '#src/messages.json' with { type: 'json' };
import {
  classNames,
  classStrings,
  isClassAttribute,
} from '#src/shared/features/tailwind-classes/lib/classStrings.ts';
import { tailwindClass } from '#src/shared/features/tailwind-classes/lib/tailwindClass.ts';

export const noDarkVariant = defineRule({
  meta: {
    type: 'suggestion',
    docs: { description: 'No dark: variant: a theme changes the values of the tokens.' },
    messages: {
      darkVariant: messages.darkVariant,
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(attribute) {
        if (!isClassAttribute(attribute)) return;
        for (const entry of classNames(classStrings(attribute))) {
          if (tailwindClass(entry.name).variants.includes('dark')) {
            context.report({
              node: entry.node,
              messageId: 'darkVariant',
              data: { name: entry.name },
            });
          }
        }
      },
    };
  },
});
