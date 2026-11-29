import { fileURLToPath } from 'node:url';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

type DesignSystemOptions = { components: string[]; files: string[] };

const REACT_NATIVE_IMPORT = "ImportDeclaration[source.value='react-native'][importKind!='type']";

export function designSystemPrimitives({ components, files }: DesignSystemOptions): OxlintConfig {
  const importedName = `[imported.name=/^(${components.join('|')})$/u]`;
  return defineConfig({
    jsPlugins: [
      {
        name: 'design-system',
        specifier: fileURLToPath(new URL('./designSystemPlugin.js', import.meta.url)),
      },
    ],
    rules: {
      'design-system/no-restricted-syntax': [
        'error',
        {
          selector: `${REACT_NATIVE_IMPORT} > ImportSpecifier[importKind!='type']${importedName}`,
          message: messages.designSystemWrapper,
        },
      ],
    },
    overrides: [{ files, rules: { 'design-system/no-restricted-syntax': 'off' } }],
  });
}
