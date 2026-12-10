import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE_ROOT = 'src/';
const TEST_ROOTS = ['test/unit/', 'test/integration/'];
const SOURCE_EXTENSION = /\.tsx?$/u;
const TEST_SUFFIXES = ['.test.ts', '.test.tsx'];

function mirrorIn(root: string, source: string): string {
  return `${root}${source.slice(SOURCE_ROOT.length)}`;
}

function mirrorsOf(source: string): string[] {
  return source.startsWith(SOURCE_ROOT) ? TEST_ROOTS.map((root) => mirrorIn(root, source)) : [];
}

function testsOfFile(dir: string, mirror: string): string[] {
  const stem = mirror.replace(SOURCE_EXTENSION, '');
  return TEST_SUFFIXES.map((suffix) => `${stem}${suffix}`).filter((test) =>
    existsSync(join(dir, test)),
  );
}

export function mirroredTests(dir: string, source: string): string[] {
  const mirrors = mirrorsOf(source);
  if (mirrors.length === 0 || !existsSync(join(dir, source))) return [];
  if (statSync(join(dir, source)).isDirectory()) {
    return mirrors.filter((mirror) => existsSync(join(dir, mirror)));
  }
  if (!SOURCE_EXTENSION.test(source)) return [];
  return mirrors.flatMap((mirror) => testsOfFile(dir, mirror));
}

export function movedTest(test: string, source: string, target: string): string | undefined {
  const root = TEST_ROOTS.find((candidate) => test.startsWith(candidate));
  if (root === undefined || !target.startsWith(SOURCE_ROOT)) return undefined;
  const targetMirror = mirrorIn(root, target);
  if (test === mirrorIn(root, source)) return targetMirror;
  return `${targetMirror.replace(SOURCE_EXTENSION, '')}${test.slice(test.lastIndexOf('.test.'))}`;
}
