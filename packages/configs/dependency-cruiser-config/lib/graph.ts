import { dirname, relative } from 'node:path';
import { project, violatedRules } from './project.ts';

const LOCAL_FILE = /^(?:src|test|third-party)\//u;

export function source(exportName: string, ...imports: string[]): string {
  const lines = imports.map((path) => `import '${path}';`);
  return [...lines, `export const ${exportName} = 1;\n`].join('\n');
}

function importPath(from: string, to: string): string {
  if (!LOCAL_FILE.test(to)) {
    return to;
  }
  const path = relative(dirname(from), to);
  return path.startsWith('.') ? path : `./${path}`;
}

export function graph(edges: Record<string, string[]>): Record<string, string> {
  const files: Record<string, string> = {};
  for (const [file, targets] of Object.entries(edges)) {
    files[file] = source('fromFile', ...targets.map((target) => importPath(file, target)));
    for (const target of targets.filter((path) => LOCAL_FILE.test(path))) {
      files[target] ??= 'export const target = 1;\n';
    }
  }
  return files;
}

export function violationsOf(edges: Record<string, string[]>, config = 'layers.cjs'): string[] {
  return violatedRules(project(graph(edges), config));
}
