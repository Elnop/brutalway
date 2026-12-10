import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { updatePackageJson } from '#src/features/scaffolding/lib/updatePackageJson.ts';

export function dropMissingTestFromDeps(dir: string): void {
  if (existsSync(join(dir, 'test'))) return;
  updatePackageJson(dir, (pkg) => {
    const { scripts } = pkg;
    const deps = scripts?.['deps'];
    if (scripts === undefined || deps === undefined) return;
    scripts['deps'] = deps.replace(' src test', ' src');
  });
}
