import { reactNativePreset } from '@brutalway/oxlint-config-react-native';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptPreset(), reactNativePreset] });
