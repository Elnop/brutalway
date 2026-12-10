import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function looseFileViolation(folder: string, name: string, holds: string): Violation {
  const path = `${folder}/${name}`;
  return {
    rule: 'loose-file',
    path,
    message:
      `${path} sits directly in ${folder}/, which only holds the folders ${holds}: ` +
      'remove it or move it into one of them',
  };
}

function foreignFolderViolation(folder: string, name: string, holds: string): Violation {
  const path = `${folder}/${name}`;
  return {
    rule: 'not-an-allowed-subfolder',
    path,
    message:
      `${path} is not an allowed subfolder of ${folder}/, which only holds ${holds}: ` +
      'rename it, remove it or move it into one of them',
  };
}

function folderViolations(
  files: readonly string[],
  folder: string,
  allowed: string[],
): Violation[] {
  const prefix = `${folder}/`;
  const holds = allowed.join(', ');
  const inside = files
    .filter((file) => file.startsWith(prefix))
    .map((file) => file.slice(prefix.length));
  const looseFiles = inside.filter((name) => !name.includes('/'));
  const foreignFolders = new Set(
    inside
      .filter((name) => name.includes('/'))
      .map((name) => name.slice(0, name.indexOf('/')))
      .filter((name) => !allowed.includes(name)),
  );
  return [
    ...looseFiles.map((name) => looseFileViolation(folder, name, holds)),
    ...[...foreignFolders].map((name) => foreignFolderViolation(folder, name, holds)),
  ];
}

export function allowedSubfolderViolations(
  files: readonly string[],
  allowed: Record<string, string[]>,
): Violation[] {
  return Object.entries(allowed).flatMap(([folder, subfolders]) =>
    folderViolations(files, folder, subfolders),
  );
}
