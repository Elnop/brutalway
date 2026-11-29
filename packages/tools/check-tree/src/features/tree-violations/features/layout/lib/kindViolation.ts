import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

export function kindViolation(
  name: string,
  folder: string,
  loose: readonly string[],
  folderExists: boolean,
): Violation {
  const listed = loose.join(', ');
  const message = folderExists
    ? `${name} has a ${folder}/ folder: move ${listed} into it`
    : `${name} holds ${listed}: move them into ${folder}/`;
  return { rule: 'kind-folder', path: `${name}/${folder}`, count: loose.length, message };
}
