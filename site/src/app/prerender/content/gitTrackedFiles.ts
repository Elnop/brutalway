import { execFileSync } from 'node:child_process';

export function gitTrackedFiles(rootDir: string): (repositoryFile: string) => boolean {
  try {
    const output = execFileSync('git', ['ls-files', '-z'], {
      cwd: rootDir,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const tracked = new Set(output.split('\0'));
    return (repositoryFile) => tracked.has(repositoryFile);
  } catch {
    return () => true;
  }
}
