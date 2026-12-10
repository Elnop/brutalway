import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function packageRoot(filename: string): string | undefined {
  let directory = dirname(filename);
  while (!existsSync(join(directory, 'package.json'))) {
    const parent = dirname(directory);
    if (parent === directory) return undefined;
    directory = parent;
  }
  return directory;
}
