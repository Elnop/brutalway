import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TEST_FOLDER } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { TEST_FOLDERS } from '#src/features/test-mirror/TestMirrorConfig.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function testFolderViolations(base: string, source: string): Violation[] {
  const root = join(base, TEST_FOLDER);
  if (!existsSync(root)) return [];
  const folders = TEST_FOLDERS.map((folder) => `${folder}/`).join(', ');
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => !entry.isDirectory() || !TEST_FOLDERS.includes(entry.name))
    .map((entry) => entry.name)
    .toSorted()
    .map((name) => {
      const path = `${TEST_FOLDER}/${name}`;
      return {
        rule: 'not-a-test-folder',
        path,
        message: fillMessage('testMirror.notTestFolder', {
          path,
          testFolder: TEST_FOLDER,
          folders,
          source,
        }),
      };
    });
}
