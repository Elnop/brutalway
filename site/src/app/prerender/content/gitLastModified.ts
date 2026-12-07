import { execFileSync } from 'node:child_process';

export function gitLastModified(rootDir: string, repositoryFile: string): string | undefined {
  try {
    const output = execFileSync('git', ['log', '-1', '--format=%cI', '--', repositoryFile], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return output === '' ? undefined : output;
  } catch {
    return undefined;
  }
}
