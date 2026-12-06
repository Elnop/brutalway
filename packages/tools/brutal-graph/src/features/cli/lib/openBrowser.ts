import { spawn } from 'node:child_process';

function browserCommand(url: string): [string, string[]] {
  if (process.platform === 'darwin') {
    return ['open', [url]];
  }
  if (process.platform === 'win32') {
    return ['cmd', ['/c', 'start', '', url]];
  }
  return ['xdg-open', [url]];
}

export function openBrowser(url: string): void {
  const [command, args] = browserCommand(url);
  const child = spawn(command, args, { detached: true, stdio: 'ignore' });
  child.on('error', (error) => process.stderr.write(`could not open ${url}: ${error.message}\n`));
  child.unref();
}
