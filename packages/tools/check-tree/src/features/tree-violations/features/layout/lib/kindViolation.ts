import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function kindViolation(
  name: string,
  folder: string,
  loose: readonly string[],
  folderExists: boolean,
): Violation {
  const listed = loose.join(', ');
  const message = folderExists
    ? `${name} has a ${folder}/ folder: move ${listed} into it`
    : fillMessage('layout.looseKindFiles', { name, count: loose.length, folder, listed });
  return { rule: 'kind-folder', path: `${name}/${folder}`, count: loose.length, message };
}
