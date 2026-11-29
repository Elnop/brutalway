import { basename, dirname } from 'node:path';
import { pathIn } from '#src/features/test-mirror/lib/pathIn.ts';
import type { MirrorScan } from '#src/features/test-mirror/TestMirrorTypes.ts';
import type { FileMove } from '#src/shared/violations/ViolationTypes.ts';

type OrphanHint = { hint: string; move?: FileMove };

function orphanHint(scan: MirrorScan, path: string, folders: readonly string[]): OrphanHint {
  const [folder, ...others] = folders;
  if (folder === undefined) {
    return {
      hint: 'move it or delete it',
    };
  }
  if (others.length > 0) {
    const listed = folders.map((found) => pathIn(scan.source, found)).join(', ');
    return { hint: `move it to the mirror of ${listed}` };
  }
  const to = pathIn(scan.unit, folder, basename(path));
  return {
    hint: `move it to ${to}`,
    move: { from: path, to },
  };
}

export function orphanTestViolation(
  scan: MirrorScan,
  test: string,
  name: string,
  folders: readonly string[],
) {
  const path = pathIn(scan.unit, test);
  const { hint, move } = orphanHint(scan, path, folders);
  const where = pathIn(scan.source, dirname(test));
  const message = `${path} has no source ${name} in ${where}: ${hint}`;
  return move === undefined
    ? { rule: 'orphan-test', path, message }
    : { rule: 'orphan-test', path, message, move };
}
