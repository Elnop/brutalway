import type { OxlintOverride } from 'oxlint';
import { ROUTER_FILES } from '#src/shared/router-files/RouterFilesConfig.ts';

const USE_CLIENT = 'ExpressionStatement[directive="use client"]';

const CLIENT_IMPORT = 'ImportDeclaration[source.value=/(?<!\\/analytics)Client(\\.ts)?$/u]';

const USE_CLIENT_PLACEMENT = {
  selector: `Program > ${USE_CLIENT}`,
  message: "'use client' goes on an XContainer, XLayout, XPage, XProvider or a file of app/.",
};

const CLIENT_READS_API = {
  selector: `Program:has(> ${USE_CLIENT}) > ${CLIENT_IMPORT}`,
  message: 'A client component calls no API client: read in a server component, pass props down.',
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
