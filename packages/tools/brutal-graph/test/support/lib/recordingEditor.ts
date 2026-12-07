import { chmod, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

type RecordingEditor = { command: string; opened: () => Promise<string> };

export async function recordingEditor(): Promise<RecordingEditor> {
  const folder = await mkdtemp(join(tmpdir(), 'brutal-graph-editor-'));
  const command = join(folder, 'editor.sh');
  const log = join(folder, 'opened.txt');
  await writeFile(command, `#!/bin/sh\nprintf '%s\\n' "$1" > '${log}'\n`);
  await chmod(command, 0o755);
  async function opened(): Promise<string> {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const text = await readFile(log, 'utf8').catch(() => null);
      if (text?.endsWith('\n') === true) {
        return text.trim();
      }
      await new Promise((done) => setTimeout(done, 50));
    }
    return '';
  }
  return { command, opened };
}
