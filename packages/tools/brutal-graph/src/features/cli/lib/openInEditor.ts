import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';

function isFile(path: string): boolean {
  return statSync(path, { throwIfNoEntry: false })?.isFile() === true;
}

function editorCommand(): string[] {
  const value = (process.env['VISUAL'] ?? process.env['EDITOR'] ?? 'code').trim();
  if (isFile(value)) {
    return [value];
  }
  return value.split(/\s+/u).filter((part) => part !== '');
}

export function openInEditor(absolutePath: string): void {
  const [command = 'code', ...args] = editorCommand();
  const child = spawn(command, [...args, absolutePath], { detached: true, stdio: 'ignore' });
  child.on('error', (error) =>
    process.stderr.write(`could not open ${command}: ${error.message}\n`),
  );
  child.unref();
}
