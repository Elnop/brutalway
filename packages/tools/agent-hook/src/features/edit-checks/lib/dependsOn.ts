import { readFileSync } from 'node:fs';
import { join } from 'node:path';

function readManifest(root: string): unknown {
  try {
    return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  } catch {
    return undefined;
  }
}

function declares(manifest: unknown, group: string, name: string) {
  if (typeof manifest !== 'object' || manifest === null) return false;
  const declared = Reflect.get(manifest, group);
  return typeof declared === 'object' && declared !== null && name in declared;
}

export function dependsOn(root: string, name: string): boolean {
  const manifest = readManifest(root);
  return ['dependencies', 'devDependencies'].some((group) => declares(manifest, group, name));
}
