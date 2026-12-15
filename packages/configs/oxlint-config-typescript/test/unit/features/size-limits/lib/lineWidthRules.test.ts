import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lineWidthRules } from '#src/features/size-limits/lib/lineWidthRules.ts';

function widthOptions(
  maxWidth: number,
  tabWidth?: number,
): { code: unknown; ignorePattern: unknown; tabWidth: unknown } {
  const rule = lineWidthRules(maxWidth, tabWidth)['line-width/max-len'];
  assert.ok(Array.isArray(rule));
  const options = rule[1];
  assert.ok(typeof options === 'object' && options !== null);
  return {
    code: Reflect.get(options, 'code'),
    ignorePattern: Reflect.get(options, 'ignorePattern'),
    tabWidth: Reflect.get(options, 'tabWidth'),
  };
}

const exemptPattern = new RegExp(String(widthOptions(120).ignorePattern), 'u');

describe('lineWidthRules', () => {
  it('sets the width and the rules against a text cut into pieces', () => {
    assert.equal(widthOptions(120).code, 120);
    assert.deepEqual(Object.keys(lineWidthRules(120)).toSorted(), [
      'line-width/max-len',
      'line-width/no-restricted-syntax',
      'no-multi-str',
      'no-useless-concat',
      'prefer-template',
    ]);
  });

  it('counts a tab as 2 columns by default and as tabWidth columns when given', () => {
    assert.equal(widthOptions(100).tabWidth, 2);
    assert.equal(widthOptions(100, 4).tabWidth, 4);
    assert.equal(widthOptions(100, 4).ignorePattern, widthOptions(100).ignorePattern);
  });

  it('exempts a line that is only an import or a re-export of a module', () => {
    const exempt = [
      "import { a } from '@/features/shell/components/AppProvidersContainer';",
      "import type { A } from '@/features/shell/components/AppProvidersContainer';",
      "import x from '@/features/shell/components/AppProvidersContainer';",
      "import * as x from '@/features/shell/components/AppProvidersContainer';",
      "import { type A, b as c } from '@/features/shell/components/AppProvidersContainer';",
      "import data from './data.json' with { type: 'json' };",
      "export { a } from '@/features/shell/components/AppProvidersContainer';",
      "export type { A } from '@/features/shell/components/AppProvidersContainer';",
      "export * as ns from '@/features/shell/components/AppProvidersContainer';",
      "import '@/features/shell/components/orchestrators/AppProvidersContainer/styles/global.css';",
      'import "@/features/shell/components/orchestrators/AppProvidersContainer/styles/global.css";',
      "} from '@/features/shell/components/AppProvidersContainer';",
      "  } from '@/features/shell/components/AppProvidersContainer'",
    ];
    assert.deepEqual(
      exempt.filter((line) => !exemptPattern.test(line)),
      [],
    );
  });

  it('exempts the lines of a module mock that only hold module paths', () => {
    const path = '@/features/shell/components/orchestrators/AppProvidersContainer';
    const exempt = [
      `jest.mock('${path}', () => require('${path}'));`,
      `vi.mock('${path}', () => import('${path}'));`,
      `vi.mock("${path}", async () => await import("${path}"));`,
      `  '${path}',`,
      `    require('${path}'),`,
      `    import('${path}'),`,
      `    await import('${path}'),`,
    ];
    assert.deepEqual(
      exempt.filter((line) => !exemptPattern.test(line)),
      [],
    );
  });

  it('keeps a mock line that holds other code or text strict', () => {
    const path = '@/features/shell/components/orchestrators/AppProvidersContainer';
    const reported = [
      `jest.mock('${path}', () => ({ ...jest.requireActual('${path}'), flag: true }));`,
      `jest.mock('${path}', () => require('${path}')); call(a, b, c);`,
      `jest.mock('${path}', () => ({ value: require('${path}') }));`,
      `  '${path} and a sentence that goes on and on',`,
      `    require('${path}').default,`,
      `    require('${path}', extra),`,
      `  'https://example.com/${'a/'.repeat(60)}',`,
      `  '${'eyJhbGciOiJI'.repeat(10)}',`,
      `    '${'long-identifier-'.repeat(8)}',`,
    ];
    assert.deepEqual(
      reported.filter((line) => exemptPattern.test(line)),
      [],
    );
  });

  it('keeps code and strings strict', () => {
    const reported = [
      "  from 'a long sentence that continues a template literal or a piece of JSX text here'",
      'const message = \'something that comes from "a/long/path/in/the/message"\';',
      'export const path = \'from "@/features/shell/components/AppProvidersContainer"\';',
      'export default describe(\'this comes from "a/long/path/in/the/message"\');',
      '  return build(argumentNumberOne, argumentNumberTwo, argumentNumberThree, argumentFour);',
      "const { a } = require('@/features/shell/components/AppProvidersContainer');",
      "const module = await import('@/features/shell/components/AppProvidersContainer');",
      "import { a } from '@/features/shell/components/AppProvidersContainer'; call(a, b, c);",
    ];
    assert.deepEqual(
      reported.filter((line) => exemptPattern.test(line)),
      [],
    );
  });
});
