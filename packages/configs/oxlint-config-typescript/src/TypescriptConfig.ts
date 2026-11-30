import { fileURLToPath } from 'node:url';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };
import { siblingModule } from '#src/shared/plugin-path/siblingModule.ts';

function resolveFromHere(specifier: string) {
  return fileURLToPath(import.meta.resolve(specifier));
}

const CONSTANT_MESSAGE = 'Exported constants belong in an XConfig.ts file (configs/ folder).';
const EXPORTED_VARIABLE = 'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator';
const EXPORTED_DECLARATION = 'ExportNamedDeclaration > :matches';
const FUNCTION_NODE = 'ArrowFunctionExpression|FunctionExpression';
const VALUE_NODE = `${FUNCTION_NODE}|NewExpression|ObjectExpression`;
const PLAIN_VALUE = `[init.type=/^(${VALUE_NODE})$/]`;
const DEFINED_VALUE = '[init.callee.name=/^define[A-Z]/]';
const WRAPPED_TYPE = '[init.type=/^TS(As|Satisfies)Expression$/]';
const WRAPPED_VALUE = `${WRAPPED_TYPE}[init.expression.type=/^(${VALUE_NODE})$/]`;
const FUNCTION_VALUE = `Property[value.type=/^(${FUNCTION_NODE})$/]`;
const HAS_FUNCTION_MEMBER = `:has(Property[method=true], ${FUNCTION_VALUE})`;
const WRAPPED_INIT = ':matches(TSAsExpression, TSSatisfiesExpression).init';
const WRAPPED_OBJECT = `${EXPORTED_VARIABLE} > ${WRAPPED_INIT}`;
const FUNCTION_INIT = ':matches(ArrowFunctionExpression, FunctionExpression).init';
const NON_CONSTANT_DECLARATIONS =
  'FunctionDeclaration, ClassDeclaration, TSTypeAliasDeclaration, TSInterfaceDeclaration';
const CONFIG_FILE_DECLARATIONS = [
  'FunctionDeclaration[id.name!=/Config$/]',
  'ClassDeclaration',
  'TSTypeAliasDeclaration',
  'TSInterfaceDeclaration',
].join(', ');
const TYPE_DECLARATION = '/^TS(TypeAlias|Interface)Declaration$/';
const GLOBAL_INTERFACE = 'TSModuleDeclaration[global=true] TSInterfaceDeclaration';
const MODULE_INTERFACE = "TSModuleDeclaration[id.type='Literal'] TSInterfaceDeclaration";

const EXPORT_PLACEMENT = [
  {
    selector: 'ExportNamedDeclaration > :matches(TSTypeAliasDeclaration, TSInterfaceDeclaration)',
    message: 'Exported types belong in an XTypes.ts file (types/ folder).',
  },
  {
    selector: 'ExportNamedDeclaration > TSEnumDeclaration',
    message: 'Exported constants belong in an XConfig.ts file (configs/ folder).',
  },
  {
    selector: `${EXPORTED_VARIABLE}:not(${PLAIN_VALUE}, ${DEFINED_VALUE}, ${WRAPPED_VALUE})`,
    message: CONSTANT_MESSAGE,
  },
  {
    selector: `${EXPORTED_VARIABLE} > ObjectExpression.init:not(${HAS_FUNCTION_MEMBER})`,
    message: CONSTANT_MESSAGE,
  },
  {
    selector: `${WRAPPED_OBJECT} > ObjectExpression.expression:not(${HAS_FUNCTION_MEMBER})`,
    message: CONSTANT_MESSAGE,
  },
];

export const typescriptConfig: OxlintConfig = defineConfig({
  plugins: ['typescript', 'import', 'oxc', 'unicorn'],
  jsPlugins: [
    { name: 'export-placement', specifier: siblingModule('plugin', import.meta.url) },
    {
      name: 'type-definitions',
      specifier: siblingModule('typeDefinitionsPlugin', import.meta.url),
    },
    {
      name: 'file-named-after-export',
      specifier: resolveFromHere('@brutalway/eslint-plugin-file-named-after-export'),
    },
    { name: 'no-comments', specifier: resolveFromHere('eslint-plugin-no-comments') },
    { name: 'check-file', specifier: resolveFromHere('eslint-plugin-check-file') },
    { name: 'sonarjs', specifier: siblingModule('cognitiveComplexityPlugin', import.meta.url) },
    { name: 'function-size', specifier: siblingModule('functionSizePlugin', import.meta.url) },
  ],
  categories: { correctness: 'error', suspicious: 'error' },
  env: { es2024: true },
  rules: {
    'import/no-cycle': 'error',
    'import/no-self-import': 'error',
    'import/no-duplicates': 'error',
    'import/no-default-export': 'error',
    'typescript/no-floating-promises': 'error',
    'typescript/no-misused-promises': 'error',
    'typescript/await-thenable': 'error',
    'typescript/no-unnecessary-type-assertion': 'error',
    'typescript/consistent-type-imports': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/switch-exhaustiveness-check': 'error',
    'typescript/ban-ts-comment': 'error',
    'typescript/no-implied-eval': 'error',
    'no-new-func': 'error',
    'func-style': ['error', 'declaration'],
    curly: ['error', 'multi-line'],
    'type-definitions/no-restricted-syntax': [
      'error',
      {
        selector: `TSInterfaceDeclaration:not(${GLOBAL_INTERFACE}, ${MODULE_INTERFACE})`,
        message: messages.interfaceDeclaration,
      },
    ],
    'no-shadow': 'off',
    'unicorn/consistent-function-scoping': 'off',
    'typescript/consistent-return': 'off',
    'oxc/no-barrel-file': ['error', { threshold: 0 }],
    'unicorn/filename-case': ['error', { cases: { camelCase: true, pascalCase: true } }],
    'no-comments/disallowComments': [
      'error',
      {
        allow: [
          'oxlint-',
          'eslint-',
          '@ts-expect-error',
          '@ts-ignore',
          '@ts-nocheck',
          '/ <reference ',
          '/usr/bin/env ',
        ],
      },
    ],
    'check-file/no-index': [
      'error',
      {
        errorMessage:
          'Barrel files ({{ target }}) are not allowed: import each module by its own path',
      },
    ],
    'check-file/filename-blocklist': [
      'error',
      {
        '**/types.ts': '*Types.ts',
        '**/*Config.tsx': '*Config.ts',
        '**/shared/**/*Container.tsx': 'features/**/*Container.tsx',
        '**/shared/**/*Layout.tsx': 'features/**/*Layout.tsx',
        '**/shared/**/*Page.tsx': 'features/**/*Page.tsx',
        '**/shared/**/*Routes.ts': 'features/*/*Routes.ts',
      },
    ],
    'file-named-after-export/file-named-after-export': 'error',
    'require-unicode-regexp': 'error',
    'no-nested-ternary': 'error',
    'no-implicit-coercion': 'error',
    'no-param-reassign': 'error',
    'no-console': ['error', { allow: ['error'] }],
    'typescript/method-signature-style': ['error', 'property'],
    'typescript/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
    'typescript/prefer-readonly': 'error',
    'typescript/no-deprecated': 'error',
    'typescript/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
    'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
    'unicorn/no-array-for-each': 'error',
    'unicorn/prefer-string-replace-all': 'error',
    'unicorn/prefer-number-properties': 'error',
    'sonarjs/cognitive-complexity': ['error', 15],
    'max-lines-per-function': ['error', { max: 25, skipBlankLines: true, skipComments: true }],
    'max-depth': ['error', 3],
    'max-nested-callbacks': ['error', 3],
    'max-params': ['error', 4],
    'function-size/max-variables': ['error', { max: 5 }],
    'function-size/max-functions': ['error', { max: 5 }],
  },
  overrides: [
    {
      files: ['**/*.ts', '**/*.tsx'],
      rules: { 'export-placement/no-restricted-syntax': ['error', ...EXPORT_PLACEMENT] },
    },
    {
      files: ['**/*Types.ts'],
      rules: {
        'export-placement/no-restricted-syntax': [
          'error',
          {
            selector: `ExportNamedDeclaration[declaration][declaration.type!=${TYPE_DECLARATION}]`,
            message: 'An XTypes.ts file only exports types: move this export out of it.',
          },
        ],
      },
    },
    {
      files: ['**/*Config.ts', '**/*Content.ts', '**/*Content.tsx'],
      rules: {
        'export-placement/no-restricted-syntax': [
          'error',
          {
            selector: `${EXPORTED_DECLARATION}(${CONFIG_FILE_DECLARATIONS})`,
            message: messages.configExports,
          },
          {
            selector: `${EXPORTED_VARIABLE} > ${FUNCTION_INIT}`,
            message: messages.configExports,
          },
        ],
      },
    },
    {
      files: ['**/*Schemas.ts'],
      rules: {
        'file-named-after-export/file-named-after-export': 'off',
        'export-placement/no-restricted-syntax': [
          'error',
          {
            selector: `${EXPORTED_DECLARATION}(${NON_CONSTANT_DECLARATIONS}, TSEnumDeclaration)`,
            message: messages.schemasExports,
          },
        ],
      },
    },
    {
      files: ['**/logger.ts', '**/*Logger.ts'],
      rules: { 'no-console': 'off' },
    },
    {
      files: ['**/*.test.ts', '**/*.test.tsx'],
      rules: { 'typescript/no-floating-promises': 'off' },
    },
    {
      files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', 'test/e2e/**'],
      rules: {
        'export-placement/no-restricted-syntax': 'off',
        'file-named-after-export/file-named-after-export': 'off',
        'max-lines-per-function': 'off',
        'function-size/max-variables': 'off',
      },
    },
    {
      files: [
        '**/*.config.ts',
        '**/*.config.mts',
        '**/plugin.ts',
        '**/*Plugin.ts',
        '**/*.d.ts',
        '**/fixtures/**',
      ],
      rules: { 'import/no-default-export': 'off' },
    },
  ],
});
