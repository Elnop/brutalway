import { fillMessage } from '#src/shared/messages/fillMessage.ts';
import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

export function sharedFiles(name: string, files: readonly string[]): Violation[] {
  if (files.length === 0) return [];
  return [
    {
      rule: 'shared-root-files',
      path: name,
      count: files.length,
      message: fillMessage('layout.sharedRootFiles', { name, listed: files.join(', ') }),
    },
  ];
}
