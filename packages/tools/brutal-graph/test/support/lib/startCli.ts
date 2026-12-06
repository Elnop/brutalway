import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

type RunningCli = { url: string; stop: () => Promise<void> };

const PACKAGE_ROOT = join(import.meta.dirname, '..', '..', '..');

export function startCli(args: string[], env: Record<string, string> = {}): Promise<RunningCli> {
  const child = spawn('node', ['dist/cli.js', ...args], {
    cwd: PACKAGE_ROOT,
    stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, ...env },
  });
  const exited = new Promise<void>((resolve) => child.once('exit', () => resolve()));
  async function stop(): Promise<void> {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
    }
    await exited;
  }
  return new Promise((resolve, reject) => {
    const lines = createInterface({ input: child.stdout });
    lines.once('line', (url) => resolve({ url, stop }));
    child.once('exit', (code) => reject(new Error(`brutal-graph exited with ${code}`)));
  });
}
