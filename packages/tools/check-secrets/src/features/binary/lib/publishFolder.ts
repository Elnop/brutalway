import { existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export function publishFolder(work: string, target: string, marker: string): void {
  if (existsSync(target) && !existsSync(join(target, marker))) {
    rmSync(target, { recursive: true, force: true });
  }
  try {
    renameSync(work, target);
  } catch (error) {
    if (!existsSync(join(target, marker))) throw error;
    rmSync(work, { recursive: true, force: true });
  }
}
