import { reactNativeConfig } from '@brutalway/oxlint-config-react-native';
import { colorFiles } from '@brutalway/oxlint-config-react-native/colorFiles';
import { designSystemPrimitives } from '@brutalway/oxlint-config-react-native/designSystemPrimitives';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  ignorePatterns: ['oxlint.config.ts'],
  extends: [
    typescriptConfig(),
    reactNativeConfig,
    designSystemPrimitives({
      components: ['Pressable', 'Text', 'TextInput'],
      files: ['src/shared/features/theme/**'],
    }),
    colorFiles(['src/shared/features/palette/**']),
  ],
});
