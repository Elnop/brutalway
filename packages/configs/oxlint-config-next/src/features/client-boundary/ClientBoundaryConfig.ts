import type { OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };
import { ROUTER_FILES } from '#src/shared/features/router-files/RouterFilesConfig.ts';

const USE_CLIENT = 'ExpressionStatement[directive="use client"]';

const CLIENT_IMPORT = 'ImportDeclaration[source.value=/(?<!\\/analytics)Client(\\.ts)?$/u]';

const USE_CLIENT_PLACEMENT = {
  selector: `Program > ${USE_CLIENT}`,
  message: messages.useClientPlacement,
};

const CLIENT_READS_API = {
  selector: `Program:has(> ${USE_CLIENT}) > ${CLIENT_IMPORT}`,
  message: messages.clientReadsApi,
};

const CLIENT_FILES = [
  '**/*Container.tsx',
  '**/*Layout.tsx',
  '**/*Page.tsx',
  '**/*Provider.tsx',
  ...ROUTER_FILES,
];

export const clientBoundaryOverrides: OxlintOverride[] = [
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'client-boundary/no-restricted-syntax': ['error', USE_CLIENT_PLACEMENT, CLIENT_READS_API],
    },
  },
  {
    files: CLIENT_FILES,
    rules: { 'client-boundary/no-restricted-syntax': ['error', CLIENT_READS_API] },
  },
  {
    files: ['**/shared/**', '**/presenters/**'],
    rules: {
      'client-boundary/no-restricted-syntax': ['error', USE_CLIENT_PLACEMENT, CLIENT_READS_API],
    },
  },
];
