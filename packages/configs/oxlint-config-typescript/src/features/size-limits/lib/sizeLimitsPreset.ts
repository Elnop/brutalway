import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import type { Limits } from '#src/shared/features/levels/LevelsTypes.ts';
import { sizeLimitsRules } from '#src/features/size-limits/lib/sizeLimitsRules.ts';
import { testFileOverride } from '#src/features/size-limits/lib/testFileOverride.ts';
import type { OwnPlugin, OwnPlugins } from '#src/shared/features/plugin-path/PluginPathTypes.ts';

function neededPlugins(limits: Limits, own: OwnPlugins): OwnPlugin[] {
  const needsFunctionSize =
    limits.functionsPerFile !== undefined || limits.variablesPerFunction !== undefined;
  return [
    ...(limits.cognitiveComplexity === undefined ? [] : [own.sonarjs]),
    ...(needsFunctionSize ? [own.functionSize] : []),
    ...(limits.lineWidth === undefined ? [] : [own.lineWidth]),
  ];
}

export function sizeLimitsPreset(limits: Limits, own: OwnPlugins, tabWidth?: number): OxlintConfig {
  return defineConfig({
    jsPlugins: neededPlugins(limits, own),
    rules: sizeLimitsRules(limits, tabWidth),
    overrides: testFileOverride(limits),
  });
}
