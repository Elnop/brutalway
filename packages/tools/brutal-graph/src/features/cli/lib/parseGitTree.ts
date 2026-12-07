import type { TreeEntry } from '#src/features/cli/CliTypes.ts';

const REGULAR_FILE_MODES = ['100644', '100755'];

function entryOf(line: string): TreeEntry[] {
  const tab = line.indexOf('\t');
  const [mode, type, oid] = line.slice(0, tab).split(' ');
  const isFile = type === 'blob' && REGULAR_FILE_MODES.includes(mode ?? '');
  return tab === -1 || !isFile || oid === undefined ? [] : [{ path: line.slice(tab + 1), oid }];
}

export function parseGitTree(output: Buffer): TreeEntry[] {
  return output.toString('utf8').split('\0').flatMap(entryOf);
}
