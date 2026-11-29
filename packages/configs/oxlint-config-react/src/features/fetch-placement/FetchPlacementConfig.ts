import type { OxlintOverride } from 'oxlint';

const EFFECT = 'CallExpression[callee.name=/^use(Layout)?Effect$/]';
const FETCH = 'CallExpression[callee.name="fetch"]';

export const fetchPlacementOverrides: OxlintOverride[] = [
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'fetch-placement/no-restricted-syntax': [
        'error',
        {
          selector: `${EFFECT} ${FETCH}`,
          message: 'No fetch in an effect: use a query hook, and put the request in an xClient.ts.',
        },
        {
          selector: `${FETCH}:not(${EFFECT} CallExpression)`,
          message:
            'Only an xClient.ts file calls fetch: move this request into the client of that API.',
        },
      ],
    },
  },
  { files: ['**/*Client.ts'], rules: { 'fetch-placement/no-restricted-syntax': 'off' } },
];
