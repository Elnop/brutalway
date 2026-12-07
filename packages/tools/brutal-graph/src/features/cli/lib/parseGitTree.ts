import type { TreeEntry } from '#src/features/cli/CliTypes.ts';

const REGULAR_FILE_MODES = ['100644', '100755'];
const SYMLINK_MODE = '120000';

function isKept(mode: string | undefined, type: string | undefined): boolean {
  return type === 'blob' && (mode === SYMLINK_MODE || REGULAR_FILE_MODES.includes(mode ?? ''));
}

function entryOf(line: string): TreeEntry[] {
  const tab = line.indexOf('\t');
  const [mode, type, oid] = line.slice(0, tab).split(' ');
  if (tab === -1 || !isKept(mode, type) || oid === undefined) {
    return [];
  }
  return [{ path: line.slice(tab + 1), oid, symlink: mode === SYMLINK_MODE }];
}

export function parseGitTree(output: Buffer): TreeEntry[] {
  return output.toString('utf8').split('\0').flatMap(entryOf);
}
