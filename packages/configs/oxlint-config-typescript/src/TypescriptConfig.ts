import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import { basePreset } from '#src/features/base/basePreset.ts';
import { sizeLimitsPreset } from '#src/features/size-limits/lib/sizeLimitsPreset.ts';
import messages from '#src/messages.json' with { type: 'json' };
import {
  DEFAULT_LEVEL,
  DEFAULT_TAB_WIDTH,
  LEVEL_NAMES,
  LEVELS,
} from '#src/shared/features/levels/LevelsConfig.ts';
import type { Level, TypescriptOptions } from '#src/shared/features/levels/LevelsTypes.ts';
import { ownPlugins } from '#src/shared/features/plugin-path/lib/ownPlugins.ts';

export function typescriptConfig(
  level: Level = DEFAULT_LEVEL,
  { tabWidth = DEFAULT_TAB_WIDTH }: TypescriptOptions = {},
): OxlintConfig {
  if (!LEVEL_NAMES.includes(level)) {
    const message = messages.unknownLevel.replace('{{level}}', level);
    throw new Error(message.replace('{{levels}}', LEVEL_NAMES.join(', ')));
  }
  if (!Number.isInteger(tabWidth) || tabWidth < 1) {
    throw new Error(messages.invalidTabWidth.replace('{{tabWidth}}', String(tabWidth)));
  }
  const own = ownPlugins(import.meta.url);
  return defineConfig({
    extends: [basePreset(own), sizeLimitsPreset(LEVELS[level], own, tabWidth)],
  });
}
