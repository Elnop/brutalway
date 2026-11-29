import type { OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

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
          message: messages.fetchInEffect,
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
