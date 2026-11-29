import { defineRule } from '@oxlint/plugins';
import {
  classNames,
  classStrings,
  isClassAttribute,
} from '#src/shared/tailwind-classes/lib/classStrings.ts';
import { tailwindClass } from '#src/shared/tailwind-classes/lib/tailwindClass.ts';

export const noDarkVariant = defineRule({
  meta: {
    type: 'suggestion',
    docs: { description: 'No dark: variant: a theme changes the values of the tokens.' },
    messages: {
      darkVariant: 'No dark variant: remove {{name}}, and give the token a dark value in its CSS.',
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
