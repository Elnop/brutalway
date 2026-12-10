import { join } from 'node:path';
import {
  MOCKS_FOLDER,
  PACKAGE_MOCKS_FOLDER,
  SCOPE,
} from '#src/features/test-mirror/TestMirrorConfig.ts';
import type { MirrorScan } from '#src/features/test-mirror/TestMirrorTypes.ts';
import { packageMockViolation } from '#src/features/test-mirror/lib/packageMockViolation.ts';
import { pathIn } from '#src/features/test-mirror/lib/pathIn.ts';
import { sourcePaths } from '#src/features/test-mirror/lib/sourcePaths.ts';
import { treeEntries } from '#src/features/test-mirror/lib/treeEntries.ts';
import { withoutExtension } from '#src/features/test-mirror/lib/withoutExtension.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function emptyScopeViolations(folders: readonly string[], files: readonly string[]): Violation[] {
  const prefix = `${PACKAGE_MOCKS_FOLDER}/${SCOPE}`;
  return folders
    .filter((folder) => folder.startsWith(prefix) && !folder.slice(prefix.length).includes('/'))
    .filter((folder) => !files.some((file) => file.startsWith(`${folder}/`)))
    .map((folder) => {
      const path = pathIn(MOCKS_FOLDER, folder);
      const message = fillMessage('testMirror.emptyScopeFolder', {
        path,
        folder: pathIn(MOCKS_FOLDER, PACKAGE_MOCKS_FOLDER),
      });
      return { rule: 'empty-scope-folder', path, message };
    });
}

export function mockViolations(
  base: string,
  scan: MirrorScan,
  packageNames: readonly string[],
): Violation[] {
  const { files, folders } = treeEntries(join(base, MOCKS_FOLDER));
  const sources = sourcePaths(scan);
  const fileViolations = files.flatMap((file) => {
    const [head, ...rest] = file.split('/');
    if (head === PACKAGE_MOCKS_FOLDER) return packageMockViolation(rest, packageNames);
    if (sources.has(withoutExtension(file))) return [];
    const path = pathIn(MOCKS_FOLDER, file);
    const message = fillMessage('testMirror.orphanMock', {
      path,
      counterpart: pathIn(scan.source, withoutExtension(file)),
      mocks: MOCKS_FOLDER,
    });
    return [{ rule: 'orphan-mock', path, message }];
  });
  return [...fileViolations, ...emptyScopeViolations(folders, files)];
}
