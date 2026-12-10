import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const SWC_OPTIONS = { parser: 'swc' };
const PACKAGE_ROOT = join(import.meta.dirname, '..');
const DEPCRUISE = join(PACKAGE_ROOT, 'node_modules', '.bin', 'depcruise');

function cruiserConfig(config: string, options: Record<string, unknown>): string {
  const extended = JSON.stringify(join(PACKAGE_ROOT, config));
  const configured = JSON.stringify({ ...SWC_OPTIONS, ...options });
  return `module.exports = { extends: ${extended}, options: ${configured} };\n`;
}

export function project(
  files: Record<string, string>,
  config = 'layers.cjs',
  options: Record<string, unknown> = {},
): string {
  const root = mkdtempSync(join(tmpdir(), 'layers-'));
  const all: Record<string, string> = {
    '.dependency-cruiser.cjs': cruiserConfig(config, options),
    'package.json': JSON.stringify({ name: 'fixture', devDependencies: { tooling: '1.0.0' } }),
    'node_modules/tooling/package.json': JSON.stringify({ name: 'tooling', main: 'index.js' }),
    'node_modules/tooling/index.js': 'module.exports = 1;\n',
    ...files,
  };
  for (const [path, content] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

export function violatedRules(
  root: string,
  folders = ['src', 'test'].filter((folder) => existsSync(join(root, folder))),
): string[] {
  const result = spawnSync(DEPCRUISE, [...folders, '--output-type', 'json'], {
    cwd: root,
    encoding: 'utf8',
  });
  const report: { summary: { violations: { rule: { name: string } }[] } } = JSON.parse(
    result.stdout,
  );
  return [...new Set(report.summary.violations.map((violation) => violation.rule.name))].toSorted();
}

export function fakePackage(name: string): Record<string, string> {
  return {
    [`node_modules/${name}/package.json`]: JSON.stringify({ name, main: 'index.js' }),
    [`node_modules/${name}/index.js`]: 'module.exports = 1;\n',
  };
}
