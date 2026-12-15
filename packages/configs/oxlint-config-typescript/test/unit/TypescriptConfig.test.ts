import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintFixture } from '@brutalway/lint-utils/lintFixture';
import { typescriptConfig } from '#src/TypescriptConfig.ts';

describe('typescriptConfig', () => {
  it('reports each convention once, with the per-file overrides', () => {
    assert.deepEqual(lintFixture(fileURLToPath(new URL('../../fixtures', import.meta.url))), [
      'area.ts:2 type-definitions(no-restricted-syntax)',
      'area.ts:6 eslint(func-style)',
      'area.ts:9 eslint(curly)',
      'area.ts:19 typescript(no-namespace)',
      'blend.ts:1 eslint(max-params)',
      'chatter.ts:2 eslint(no-console)',
      'clamp.ts:1 typescript(method-signature-style)',
      'clamp.ts:4 eslint(no-param-reassign)',
      'clamp.ts:5 unicorn(no-array-for-each)',
      'clamp.ts:6 eslint(no-nested-ternary)',
      'clamp.ts:6 eslint(require-unicode-regexp)',
      'discount.ts:1 import(no-default-export)',
      'features/list/shared/drafts/draftsRoutes.ts:1 check-file(filename-blocklist)',
      'formatPrice.ts:1 file-named-after-export(file-named-after-export)',
      'gather.ts:1 function-size(max-variables)',
      'hazards.ts:2 eslint(no-var)',
      'hazards.ts:3 eslint(prefer-const)',
      'hazards.ts:4 eslint(eqeqeq)',
      'hazards.ts:5 eslint(no-eval)',
      'hazards.ts:9 eslint(no-multi-assign)',
      'hazards.ts:10 eslint(no-cond-assign)',
      'hazards.ts:16 eslint(no-fallthrough)',
      'hazards.ts:21 banned-syntax(no-restricted-syntax)',
      'hazards.ts:24 eslint(no-throw-literal)',
      'helperConfig.ts:1 export-placement(no-restricted-syntax)',
      'helpers.ts:3 export-placement(no-restricted-syntax)',
      'helpers.ts:4 export-placement(no-restricted-syntax)',
      'helpers.ts:5 export-placement(no-restricted-syntax)',
      'helpers.ts:19 export-placement(no-restricted-syntax)',
      'helpers.ts:22 export-placement(no-restricted-syntax)',
      'helpers.ts:23 no-comments(disallowComments)',
      'index.ts:1 check-file(no-index)',
      'measure.ts:1 import(no-duplicates)',
      'mockFunctions.ts:9 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:10 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:13 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:14 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:15 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:16 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:19 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:20 export-placement(no-restricted-syntax)',
      'mockFunctions.ts:21 export-placement(no-restricted-syntax)',
      'nest.ts:3 eslint(max-nested-callbacks)',
      'settle.ts:1 sonarjs(cognitive-complexity)',
      'settle.ts:6 eslint(max-depth)',
      'shapeConfig.ts:2 export-placement(no-restricted-syntax)',
      'ShapeConfig.tsx:1 check-file(filename-blocklist)',
      'ShapeConfig.tsx:1 export-placement(no-restricted-syntax)',
      'shapes.ts:1 oxc(no-barrel-file)',
      'shapeTypes.ts:2 export-placement(no-restricted-syntax)',
      'shared/todos/todosRoutes.ts:1 check-file(filename-blocklist)',
      'silence.ts:2 typescript(ban-ts-comment)',
      'silence.ts:4 typescript(ban-ts-comment)',
      'silence.ts:8 eslint(no-new-func)',
      'squareSchemas.ts:2 export-placement(no-restricted-syntax)',
      'tally.ts:1 eslint(max-lines-per-function)',
      'tally.ts:1 function-size(max-variables)',
      'toolbox.ts:21 function-size(max-functions)',
      'types.ts:1 check-file(filename-blocklist)',
      'types.ts:1 export-placement(no-restricted-syntax)',
      'types.ts:2 export-placement(no-restricted-syntax)',
      'unchecked.ts:1 typescript(ban-ts-comment)',
    ]);
  });
});

afterEach(() => {
  delete process.env['RIGOR_LEVEL'];
  delete process.env['TAB_WIDTH'];
});

const LEVELS_DIRECTORY = fileURLToPath(new URL('../../fixtures/levels', import.meta.url));

const WIDE_IMPORTS_DIRECTORY = fileURLToPath(
  new URL('../../fixtures/wide-imports', import.meta.url),
);

const WIDE_MOCKS_DIRECTORY = fileURLToPath(new URL('../../fixtures/wide-mocks', import.meta.url));

const TAB_WIDTH_DIRECTORY = fileURLToPath(new URL('../../fixtures/tab-width', import.meta.url));

function lintAtTabWidth(tabWidth?: number): string[] {
  if (tabWidth !== undefined) process.env['TAB_WIDTH'] = String(tabWidth);
  return lintFixture(TAB_WIDTH_DIRECTORY);
}

function lintAtLevel(level: string): string[] {
  process.env['RIGOR_LEVEL'] = level;
  return lintFixture(LEVELS_DIRECTORY);
}

describe('typescriptConfig levels', () => {
  it('keeps the bug rules and no size limit in permissive', () => {
    assert.deepEqual(lintAtLevel('permissive'), ['bug.ts:2 eslint(no-console)']);
  });

  it('applies the rigorous limits', () => {
    assert.deepEqual(lintAtLevel('rigorous'), [
      'bug.ts:2 eslint(no-console)',
      'deep5.ts:6 eslint(max-depth)',
      'long60.ts:1 eslint(max-lines-per-function)',
      'wide130.ts:2 line-width(max-len)',
    ]);
  });

  it('applies the brutal limits', () => {
    assert.deepEqual(lintAtLevel('brutal'), [
      'bug.ts:2 eslint(no-console)',
      'deep4.ts:5 eslint(max-depth)',
      'deep5.ts:5 eslint(max-depth)',
      'deep5.ts:6 eslint(max-depth)',
      'long30.ts:1 eslint(max-lines-per-function)',
      'long60.ts:1 eslint(max-lines-per-function)',
      'six.ts:21 function-size(max-functions)',
      'wide110.ts:2 line-width(max-len)',
      'wide130.ts:2 line-width(max-len)',
    ]);
  });

  it('nests: what a looser level reports, a stricter level reports too', () => {
    const permissive = lintAtLevel('permissive');
    const rigorous = lintAtLevel('rigorous');
    const brutal = lintAtLevel('brutal');
    assert.deepEqual(
      permissive.filter((entry) => !rigorous.includes(entry)),
      [],
    );
    assert.deepEqual(
      rigorous.filter((entry) => !brutal.includes(entry)),
      [],
    );
  });

  it('counts 300 lines of code as the limit of a file', () => {
    process.env['RIGOR_LEVEL'] = 'rigorous';
    const directory = mkdtempSync(join(LEVELS_DIRECTORY, 'edge-'));
    try {
      copyFileSync(join(LEVELS_DIRECTORY, 'oxlint.config.ts'), join(directory, 'oxlint.config.ts'));
      writeFileSync(join(directory, 'edge300.ts'), fileOf('edge300', 295));
      writeFileSync(join(directory, 'edge301.ts'), fileOf('edge301', 296));
      assert.deepEqual(lintFixture(directory), ['edge301.ts:302 eslint(max-lines)']);
    } finally {
      rmSync(directory, { recursive: true });
    }
  });

  it('refuses an unknown level and lists the valid ones', () => {
    assert.throws(
      () => Reflect.apply(typescriptConfig, undefined, ['strict']),
      /Unknown rigor level 'strict': choose one of permissive, rigorous, brutal/u,
    );
  });

  it('exempts import and re-export lines from the width and keeps code and strings strict', () => {
    assert.deepEqual(lintFixture(WIDE_IMPORTS_DIRECTORY), [
      'wideImports.ts:9 import(no-unassigned-import)',
      'wideImports.ts:16 line-width(max-len)',
    ]);
  });

  it('exempts the module paths of a module mock and keeps the other code of a mock strict', () => {
    assert.deepEqual(lintFixture(WIDE_MOCKS_DIRECTORY), ['wideMocks.ts:13 line-width(max-len)']);
  });

  it('counts a tab as 2 columns by default and keeps the import exemption', () => {
    assert.deepEqual(lintAtTabWidth(), ['tabbedConfig.ts:6 line-width(max-len)']);
  });

  it('counts a tab as tabWidth columns when the option is set', () => {
    assert.deepEqual(lintAtTabWidth(4), [
      'tabbedConfig.ts:5 line-width(max-len)',
      'tabbedConfig.ts:6 line-width(max-len)',
    ]);
    assert.deepEqual(lintAtTabWidth(1), []);
  });

  it('refuses a tab width that is not a positive integer', () => {
    for (const tabWidth of [0, -2, 2.5, Number.NaN]) {
      assert.throws(
        () => typescriptConfig('brutal', { tabWidth }),
        /Invalid tab width .*: use a positive whole number/u,
      );
    }
  });

  it('is brutal without an argument', () => {
    assert.deepEqual(typescriptConfig(), typescriptConfig('brutal'));
  });
});

function fileOf(name: string, valueLines: number): string {
  const values = Array.from({ length: valueLines }, () => '  1,').join('\n');
  const exported = [`export function ${name}(): number[] {`, '  return values;', '}'].join('\n');
  return `const values = [\n${values}\n];\n\n${exported}\n`;
}
