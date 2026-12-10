import { join } from 'node:path';
import { packageRoot } from '#src/shared/features/package-root/packageRoot.ts';

export const TEXTS_ROOT = join(packageRoot(import.meta.dirname), 'texts');
