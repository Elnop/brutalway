import type { DummyRuleMap } from 'oxlint';

const SERVER_FUNCTIONS = [
  {
    selector: 'ExpressionStatement[directive="use server"]',
    message: 'No server action: add a route handler (route.ts) and call it with TanStack Query.',
  },
  {
    selector: 'ExpressionStatement[directive=/^use cache/]',
    message: "No 'use cache': cache in the route handler or set the staleTime of the query.",
  },
];

export const noServerFunctionsRules: DummyRuleMap = {
  'server-actions/no-restricted-syntax': ['error', ...SERVER_FUNCTIONS],
};
