import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FOLDERS = 30;
const FILES_PER_FOLDER = 30;

function fileSource(file: number): string {
  return file === 0
    ? 'export const f0 = 0;\n'
    : `import { f${file - 1} } from './f${file - 1}.ts';\nexport const f${file} = f${file - 1};\n`;
}

async function writeFolder(root: string, folder: number): Promise<void> {
  const directory = join(root, `pkg${folder}`);
  await mkdir(directory, { recursive: true });
  for (let file = 0; file < FILES_PER_FOLDER; file += 1) {
    await writeFile(join(directory, `f${file}.ts`), fileSource(file));
  }
}

export async function writeBigRepo(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-big-'));
  for (let folder = 0; folder < FOLDERS; folder += 1) {
    await writeFolder(root, folder);
  }
  return root;
}
