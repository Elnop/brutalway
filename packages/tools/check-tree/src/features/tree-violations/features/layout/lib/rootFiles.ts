import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function rootFiles(
  name: string,
  files: readonly string[],
  rule: 'shared-root-files' | 'layer-root-files',
  message: (listed: string) => string,
): Violation[] {
  if (files.length === 0) return [];
  return [{ rule, path: name, count: files.length, message: message(files.join(', ')) }];
}
