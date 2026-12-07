import type { Rename } from '#src/shared/graph-format/GraphTypes.ts';

function isRenameAt(fields: string[], index: number): boolean {
  return (fields[index] ?? '').startsWith('R');
}

export function parseGitRenames(output: Buffer): Rename[] {
  const fields = output.toString('utf8').split('\0');
  const renames: Rename[] = [];
  let index = 0;
  while (index < fields.length) {
    const from = fields[index + 1];
    const to = fields[index + 2];
    if (isRenameAt(fields, index) && from !== undefined && to !== undefined) {
      renames.push({ from, to });
    }
    index += isRenameAt(fields, index) ? 3 : 2;
  }
  return renames;
}
