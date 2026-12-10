import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import { BASE_CONFIG } from '#src/features/base/BaseConfig.ts';
import type { OwnPlugins } from '#src/shared/features/plugin-path/PluginPathTypes.ts';

export function basePreset(own: OwnPlugins): OxlintConfig {
  return defineConfig({
    ...BASE_CONFIG,
    jsPlugins: [
      own.exportPlacement,
      own.typeDefinitions,
      own.bannedSyntax,
      ...(BASE_CONFIG.jsPlugins ?? []),
    ],
  });
}
