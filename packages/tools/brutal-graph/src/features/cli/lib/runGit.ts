import { spawn } from 'node:child_process';
import type { GitRun } from '#src/features/cli/CliTypes.ts';

export function runGit(request: GitRun): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('git', request.args, {
      cwd: request.cwd,
      env: request.env ?? process.env,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => out.push(chunk));
    child.stderr.on('data', (chunk: Buffer) => err.push(chunk));
    child.once('error', reject);
    child.once('close', (code) => {
      if (code === 0) {
        resolve(Buffer.concat(out));
        return;
      }
      reject(new Error(Buffer.concat(err).toString('utf8').trim() || `git exited with ${code}`));
    });
    child.stdin.on('error', () => undefined);
    child.stdin.end(request.input);
  });
}
