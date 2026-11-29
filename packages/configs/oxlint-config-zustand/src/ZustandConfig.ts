import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

const USE_STORE_WITHOUT_SELECTOR = "CallExpression[callee.name='useStore'][arguments.length=1]";
const STORE_HOOK_WITHOUT_ARGUMENT =
  'CallExpression[callee.name=/^use[A-Z]\\w*Store$/u][arguments.length=0]';

function resolveFromHere(specifier: string) {
  return fileURLToPath(import.meta.resolve(specifier));
}

export const zustandConfig: OxlintConfig = defineConfig({
  extends: [typescriptConfig],
  jsPlugins: [
    { name: 'store-layout', specifier: resolveFromHere('@brutalway/eslint-plugin-store-layout') },
    { name: 'selector-naming', specifier: fileURLToPath(new URL('./plugin.js', import.meta.url)) },
    {
      name: 'store-selector',
      specifier: fileURLToPath(new URL('./storeSelectorPlugin.js', import.meta.url)),
    },
  ],
  rules: {
    'store-layout/store-layout': 'error',
    'store-selector/no-restricted-syntax': [
      'error',
      {
        selector: `${USE_STORE_WITHOUT_SELECTOR}, ${STORE_HOOK_WITHOUT_ARGUMENT}`,
        message: messages.storeSelector,
      },
    ],
  },
  overrides: [
    {
      files: ['**/*Selectors.ts'],
      rules: {
        'selector-naming/no-restricted-syntax': [
          'error',
          {
            selector:
              'ExportNamedDeclaration > FunctionDeclaration > Identifier.id[name!=/^select[A-Z]/]',
            message: 'An XSelectors.ts file only exports selectors named selectX.',
          },
        ],
      },
    },
    {
      files: ['**/*Store.ts'],
      rules: {
        'file-named-after-export/file-named-after-export': 'off',
        'export-placement/no-restricted-syntax': [
          'error',
          {
            selector:
              'ExportNamedDeclaration > :matches(TSTypeAliasDeclaration, TSInterfaceDeclaration)',
            message: 'Exported types belong in an XTypes.ts file (types/ folder).',
          },
        ],
      },
    },
  ],
});
