import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TEXTS_ROOT } from '#src/features/stacks/configs/TextsConfig.ts';

export function readText(name: string): string {
  return readFileSync(join(TEXTS_ROOT, name), 'utf8');
}
