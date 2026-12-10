import { existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export function publishFolder(work: string, target: string, marker: string): void {
  function isComplete(): boolean {
    return existsSync(join(target, marker));
  }
  if (existsSync(target) && !isComplete()) {
    const stale = `${target}-stale-${process.pid}`;
    try {
      renameSync(target, stale);
      rmSync(stale, { recursive: true, force: true });
    } catch {
      if (isComplete()) {
        rmSync(work, { recursive: true, force: true });
        return;
      }
    }
  }
  try {
    renameSync(work, target);
  } catch (error) {
    if (!isComplete()) throw error;
    rmSync(work, { recursive: true, force: true });
  }
}
