import { reactNativeConfig } from '@brutalway/oxlint-config-react-native';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), reactNativeConfig] });
