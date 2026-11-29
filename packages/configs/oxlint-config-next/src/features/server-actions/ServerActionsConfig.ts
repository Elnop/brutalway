import type { OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

const USE_SERVER = 'ExpressionStatement[directive="use server"]';

const USE_SERVER_FILE = `Program:has(> ${USE_SERVER})`;
const EXPORTED_FUNCTION = `${USE_SERVER_FILE} > ExportNamedDeclaration > FunctionDeclaration`;

const SERVER_ACTIONS = [
  {
    selector: `:function > BlockStatement > ${USE_SERVER}`,
    message: messages.serverActionFile,
  },
  {
    selector: `${USE_SERVER_FILE} > ExportNamedDeclaration ~ ExportNamedDeclaration`,
    message: messages.singleServerAction,
  },
  {
    selector: `${EXPORTED_FUNCTION}[async=false]`,
    message: 'A server action is an async function: add async.',
  },
];

export const serverActionsOverrides: OxlintOverride[] = [
  {
    files: ['**/*.ts'],
    rules: { 'server-actions/no-restricted-syntax': ['error', ...SERVER_ACTIONS] },
  },
  {
    files: ['**/*.tsx'],
    rules: {
      'server-actions/no-restricted-syntax': [
        'error',
        ...SERVER_ACTIONS,
        {
          selector: `Program > ${USE_SERVER}`,
          message: "A 'use server' file holds no JSX: rename it to .ts.",
        },
      ],
    },
  },
];
