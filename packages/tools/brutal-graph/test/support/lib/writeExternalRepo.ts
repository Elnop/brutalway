import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

function lines(...texts: string[]): string {
  return `${texts.join('\n')}\n`;
}

const EXTERNAL_FILES: Record<string, string> = {
  'main.ts': lines(
    "import { app } from './src/app.ts';",
    "import { page } from './src/views/page.ts';",
    'export const main = [app, page];',
  ),
  'src/app.ts': lines(
    "import { createElement } from 'react';",
    "import { readFileSync } from 'node:fs';",
    'export const app = () => [createElement, readFileSync];',
  ),
  'src/api.ts': lines(
    'export const users = (id: string) => fetch(`https://api.github.com/users/${id}`);',
    'export const own = (id: string) => fetch(`/api/users/${id}`);',
    'export const lost = (base: string) => fetch(`${base}/x`);',
  ),
  'src/views/page.ts': lines(
    "import { createElement } from 'react';",
    "import { users } from '../api.ts';",
    'export const page = () => [createElement, users];',
  ),
  'src/loop/x.ts': lines(
    "import { y } from './y.ts';",
    "import { useState } from 'react';",
    'export const x = () => [y, useState];',
  ),
  'src/loop/y.ts': lines("import { x } from './x.ts';", 'export const y = () => x;'),
};

export async function writeExternalRepo(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'brutal-graph-externals-'));
  for (const [path, content] of Object.entries(EXTERNAL_FILES)) {
    await mkdir(join(root, dirname(path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}
