import { COMPONENT_FOLDERS } from '#src/features/tree-violations/TreeViolationsConfig.ts';
import type { FileGroup } from '#src/features/tree-violations/TreeViolationsTypes.ts';

export function belongsToGroup({ include, exclude }: FileGroup, fileName: string): boolean {
  return (
    include.every((pattern) => pattern.test(fileName)) &&
    !exclude.some((pattern) => pattern.test(fileName))
  );
}

export function appliesInFolder({ folder, appliesIn }: FileGroup, folderName: string): boolean {
  if (appliesIn === 'components') return folderName === 'components';
  if (appliesIn === 'outsideComponentFolders') return !COMPONENT_FOLDERS.has(folderName);
  return folderName !== folder;
}
