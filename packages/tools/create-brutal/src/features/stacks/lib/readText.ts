import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { packageRoot } from '#src/shared/features/package-root/packageRoot.ts';

const TEXTS_ROOT = join(packageRoot(import.meta.dirname), 'texts');

export function readText(name: string): string {
	return readFileSync(join(TEXTS_ROOT, name), 'utf8');
}
