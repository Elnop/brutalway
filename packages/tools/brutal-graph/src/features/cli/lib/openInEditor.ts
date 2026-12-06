import { spawn } from 'node:child_process';

export function openInEditor(absolutePath: string): void {
  const [command = 'code', ...args] = (process.env['VISUAL'] ?? process.env['EDITOR'] ?? 'code')
    .split(/\s+/u)
    .filter((part) => part !== '');
  const child = spawn(command, [...args, absolutePath], { detached: true, stdio: 'ignore' });
  child.on('error', (error) =>
    process.stderr.write(`could not open ${command}: ${error.message}\n`),
  );
  child.unref();
}
