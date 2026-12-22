import { join } from 'node:path';
import { packageRoot } from '#src/shared/features/package-root/packageRoot.ts';

export function overlaysRoot(): string {
	return join(packageRoot(import.meta.dirname), 'overlays');
}

export function localRoot(): string {
	return join(packageRoot(import.meta.dirname), '..', '..', '..');
}
