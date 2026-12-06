import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';

function isFile(path: string): boolean {
  return statSync(path, { throwIfNoEntry: false })?.isFile() === true;
}

function configuredEditor(): string {
  const candidates = [process.env['VISUAL'], process.env['EDITOR']].map((value) => value?.trim());
  return candidates.find((value) => value !== undefined && value !== '') ?? 'code';
}

function editorCommand(): string[] {
  const value = configuredEditor();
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
