import { parseBlobs } from '#src/features/cli/lib/parseBlobs.ts';
import { runGit } from '#src/features/cli/lib/runGit.ts';

export async function readBlobs(root: string, oids: string[]): Promise<Map<string, string>> {
  const output = await runGit({
    cwd: root,
    args: ['cat-file', '--batch'],
    input: oids.map((oid) => `${oid}\n`).join(''),
  });
  return parseBlobs(output, oids);
}
