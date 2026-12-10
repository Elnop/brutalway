import type { OwnPlugins } from '#src/shared/features/plugin-path/PluginPathTypes.ts';
import { siblingModule } from '#src/shared/features/plugin-path/lib/siblingModule.ts';

export function ownPlugins(from: string): OwnPlugins {
  return {
    exportPlacement: { name: 'export-placement', specifier: siblingModule('plugin', from) },
    typeDefinitions: {
      name: 'type-definitions',
      specifier: siblingModule('typeDefinitionsPlugin', from),
    },
    bannedSyntax: {
      name: 'banned-syntax',
      specifier: siblingModule('bannedSyntaxPlugin', from),
    },
    sonarjs: { name: 'sonarjs', specifier: siblingModule('cognitiveComplexityPlugin', from) },
    functionSize: { name: 'function-size', specifier: siblingModule('functionSizePlugin', from) },
    lineWidth: { name: 'line-width', specifier: siblingModule('lineWidthPlugin', from) },
  };
}
