import { basename, dirname, join } from 'node:path';
import { TEST_FOLDER } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { MIRRORED_FOLDERS, UNIT_FOLDER } from '#src/features/test-mirror/TestMirrorConfig.ts';
import { testFolderViolations } from '#src/features/test-mirror/lib/testFolderViolations.ts';
import { testInSourceViolations } from '#src/features/test-mirror/lib/testInSourceViolations.ts';
import { treeEntries } from '#src/features/test-mirror/lib/treeEntries.ts';
import { mockViolations } from '#src/features/test-mirror/lib/mockViolations.ts';
import { mirrorViolations } from '#src/features/test-mirror/lib/mirrorViolations.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export function testMirrorViolations(
  sourceRoot: string,
  platforms?: readonly string[],
  packageNames: readonly string[] = [],
): Violation[] {
  const base = dirname(sourceRoot);
  const unit = `${TEST_FOLDER}/${UNIT_FOLDER}`;
  const source = basename(sourceRoot);
  const sources = treeEntries(sourceRoot);
  return [
    ...testInSourceViolations(source, unit, sources.files),
    ...testFolderViolations(base, source),
    ...mockViolations(base, { source, mirror: unit, sources, platforms }, packageNames),
    ...MIRRORED_FOLDERS.flatMap((folder) => {
      const mirror = `${TEST_FOLDER}/${folder}`;
      return mirrorViolations(
        { source, mirror, sources, platforms },
        treeEntries(join(base, mirror)),
      );
    }),
  ];
}
