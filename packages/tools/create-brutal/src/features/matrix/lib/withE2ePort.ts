import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TEMPLATE_PORT = '4173';

export function e2ePortOf(stackIndex: number, runIndex: number): number {
  return 20_000 + stackIndex * 1000 + runIndex;
}

export function withE2ePort(dir: string, port: number): void {
  const config = join(dir, 'playwright.config.ts');
  if (!existsSync(config)) return;
  writeFileSync(config, readFileSync(config, 'utf8').replaceAll(TEMPLATE_PORT, String(port)));
}
