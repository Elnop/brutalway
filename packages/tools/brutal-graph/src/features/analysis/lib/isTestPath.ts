import { TEST_FOLDERS, TEST_NAME } from '#src/features/analysis/configs/RolesConfig.ts';

export function isTestPath(relativeToProject: string): boolean {
  const segments = relativeToProject.split('/');
  const folders = segments.slice(0, -1);
  return (
    folders.some((folder) => TEST_FOLDERS.includes(folder)) || TEST_NAME.test(segments.at(-1) ?? '')
  );
}
