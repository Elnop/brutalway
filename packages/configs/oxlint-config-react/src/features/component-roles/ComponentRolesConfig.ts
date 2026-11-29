import type { OxlintOverride } from 'oxlint';

const MAX_COMPONENT_PROPS = 6;

const CALLED_METHOD = 'CallExpression > MemberExpression.callee';
const FORMAT_METHODS = 'toLocaleString|toLocaleDateString|toLocaleTimeString|toFixed';
const FORMAT_MESSAGE = 'A presenter renders what it gets: format in the orchestrator or a hook.';

const PROPS_LITERAL = 'TSTypeAliasDeclaration[id.name=/Props$/] > TSTypeLiteral';

const PRESENTER_FORMATTING = [
  {
    selector: `${CALLED_METHOD}[property.name=/^(${FORMAT_METHODS})$/]`,
    message: FORMAT_MESSAGE,
  },
  { selector: 'MemberExpression[object.name="Intl"]', message: FORMAT_MESSAGE },
  {
    selector: `${CALLED_METHOD}[property.name=/^(sort|toSorted|filter|reduce)$/]`,
    message: 'A presenter renders what it gets: sort and filter in the orchestrator or a hook.',
  },
];

const COMPONENT_ROLES = [
  {
    selector: `${PROPS_LITERAL} > TSPropertySignature:nth-child(${MAX_COMPONENT_PROPS + 1})`,
    message: `A component takes at most ${MAX_COMPONENT_PROPS} props: group some, or split it.`,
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
