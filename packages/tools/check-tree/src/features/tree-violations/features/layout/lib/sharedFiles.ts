import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

export function sharedFiles(name: string, files: readonly string[]): Violation[] {
  if (files.length === 0) return [];
  return [
    {
      rule: 'shared-root-files',
      path: name,
      count: files.length,
      message: `${name} holds ${files.join(', ')}: move each into a shared feature folder`,
    },
  ];
}
