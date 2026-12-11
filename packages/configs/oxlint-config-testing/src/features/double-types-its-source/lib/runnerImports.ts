import type { ESTree } from '@oxlint/plugins';
import type { RunnerImports } from '#src/features/double-types-its-source/doubleFindingTypes.ts';

const RUNNER_OF_MODULE: Record<string, string> = { '@jest/globals': 'jest', vitest: 'vi' };

function noteSpecifier(
  specifier: ESTree.ImportDeclarationSpecifier,
  runner: string,
  imports: RunnerImports,
): void {
  imports.known.add(specifier.local.name);
  const isNamedRunner =
    specifier.type === 'ImportSpecifier' &&
    specifier.imported.type === 'Identifier' &&
    specifier.imported.name === runner &&
    specifier.local.name === runner;
  if (isNamedRunner) imports.bound.add(runner);
}

export function runnerImports(program: ESTree.Program): RunnerImports {
  const imports: RunnerImports = { known: new Set(['jest', 'vi']), bound: new Set() };
  for (const statement of program.body) {
    if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') continue;
    const runner = RUNNER_OF_MODULE[statement.source.value];
    if (runner === undefined) continue;
    for (const specifier of statement.specifiers) noteSpecifier(specifier, runner, imports);
  }
  return imports;
}
