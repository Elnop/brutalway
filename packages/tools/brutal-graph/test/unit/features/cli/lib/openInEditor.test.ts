import assert from 'node:assert/strict';
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { openInEditor } from '#src/features/cli/lib/openInEditor.ts';

const saved = { visual: process.env['VISUAL'], editor: process.env['EDITOR'] };

let folder = '';
let record = '';

async function recordingEditor(directory: string): Promise<string> {
  await mkdir(directory, { recursive: true });
  const editor = join(directory, 'editor.sh');
  await writeFile(editor, `#!/bin/sh\nprintf '%s\\n' "$#" "$@" > '${record}'\n`);
  await chmod(editor, 0o755);
  return editor;
}

async function recorded(): Promise<string[]> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const text = await readFile(record, 'utf8').catch(() => null);
    if (text?.endsWith('\n') === true) {
      return text.trimEnd().split('\n');
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('the editor never ran');
}

function restore(name: 'VISUAL' | 'EDITOR', value: string | undefined): void {
  if (value === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = value;
  }
}

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'brutal-graph-editor-'));
});

afterEach(async () => {
  restore('VISUAL', saved.visual);
  restore('EDITOR', saved.editor);
  await rm(record, { force: true });
});

after(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('openInEditor', () => {
  it('runs a VISUAL whose whole value is an existing file, even with a space', async () => {
    record = join(folder, 'space.txt');
    process.env['VISUAL'] = await recordingEditor(join(folder, 'my editor'));
    openInEditor('/repo/my file.ts');
    assert.deepEqual(await recorded(), ['1', '/repo/my file.ts']);
  });

  it('splits a VISUAL that is not a file into a command and its arguments', async () => {
    record = join(folder, 'split.txt');
    process.env['VISUAL'] = `${await recordingEditor(join(folder, 'plain'))} --wait`;
    openInEditor('/repo/a.ts');
    assert.deepEqual(await recorded(), ['2', '--wait', '/repo/a.ts']);
  });

  it('falls back to EDITOR when VISUAL is unset', async () => {
    record = join(folder, 'editor.txt');
    delete process.env['VISUAL'];
    process.env['EDITOR'] = await recordingEditor(join(folder, 'fallback'));
    openInEditor('/repo/b.ts');
    assert.deepEqual(await recorded(), ['1', '/repo/b.ts']);
  });

  it('falls back to EDITOR when VISUAL is empty or blank', async () => {
    record = join(folder, 'blank.txt');
    process.env['VISUAL'] = '  ';
    process.env['EDITOR'] = await recordingEditor(join(folder, 'blank'));
    openInEditor('/repo/c.ts');
    assert.deepEqual(await recorded(), ['1', '/repo/c.ts']);
  });
});
