import type { DummyRuleMap } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

const SERVER_FUNCTIONS = [
  {
    selector: 'ExpressionStatement[directive="use server"]',
    message: messages.noServerAction,
  },
  {
    selector: 'ExpressionStatement[directive=/^use cache/]',
    message: messages.noUseCache,
  },
];

export const noServerFunctionsRules: DummyRuleMap = {
  'server-actions/no-restricted-syntax': ['error', ...SERVER_FUNCTIONS],
};
