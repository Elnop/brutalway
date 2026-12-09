import { LOCALES_FOLDER } from '#src/features/tree-violations/features/layout/LayoutConfig.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function localesChecks(
  name: string,
  check: 'locales' | 'language',
  files: readonly string[],
): Violation[] {
  if (check === 'locales') {
    return files.map((file) => ({
      rule: 'locales-file',
      path: `${name}/${file}`,
      message: fillMessage('layout.localesRootFile', { name, file, locales: LOCALES_FOLDER }),
    }));
  }
  return files
    .filter((file) => !file.endsWith('.json'))
    .map((file) => ({
      rule: 'not-a-locale-file',
      path: `${name}/${file}`,
      message: `${name}/${file} is not a .json file: a language folder holds .json files only`,
    }));
}
