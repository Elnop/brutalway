import type { OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

const MAX_COMPONENT_PROPS = 6;

const CALLED_METHOD = 'CallExpression > MemberExpression.callee';
const FORMAT_METHODS = 'toLocaleString|toLocaleDateString|toLocaleTimeString|toFixed';

const PROPS_LITERAL = 'TSTypeAliasDeclaration[id.name=/Props$/] > TSTypeLiteral';

const PRESENTER_FORMATTING = [
  {
    selector: `${CALLED_METHOD}[property.name=/^(${FORMAT_METHODS})$/]`,
    message: messages.presenterFormat,
  },
  { selector: 'MemberExpression[object.name="Intl"]', message: messages.presenterFormat },
  {
    selector: `${CALLED_METHOD}[property.name=/^(sort|toSorted|filter|reduce)$/]`,
    message: messages.presenterSort,
  },
];

const COMPONENT_ROLES = [
  {
    selector: `${PROPS_LITERAL} > TSPropertySignature:nth-child(${MAX_COMPONENT_PROPS + 1})`,
    message: messages.maxProps.replace('{max}', String(MAX_COMPONENT_PROPS)),
  },
];

export const componentRolesOverrides: OxlintOverride[] = [
  {
    files: ['**/*.tsx'],
    rules: {
      'component-roles/no-restricted-syntax': [
        'error',
        ...COMPONENT_ROLES,
        ...PRESENTER_FORMATTING,
      ],
    },
  },
  {
    files: ['**/*Container.tsx', '**/*Layout.tsx', '**/*Page.tsx'],
    rules: { 'component-roles/no-restricted-syntax': ['error', ...COMPONENT_ROLES] },
  },
];
