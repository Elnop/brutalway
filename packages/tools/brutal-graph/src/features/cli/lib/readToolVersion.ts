import { readFile } from 'node:fs/promises';

export async function readToolVersion(): Promise<string> {
  const text = await readFile(new URL('../package.json', import.meta.url), 'utf8');
  const manifest: { version?: string } = JSON.parse(text);
  return manifest.version ?? '0.0.0';
}
