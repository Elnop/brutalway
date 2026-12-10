import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { serverStateExtends } from '#src/features/stacks/lib/serverStateExtends.ts';
import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';

const PERMISSIVE_CONFIGS = [
  "typescriptConfig('permissive')",
  'reactViteConfig',
  'shadcnConfig',
  'tailwindConfig',
  'i18nextConfig',
  'testingConfig',
];

const CHANGES = serverStateExtends({
  preset: 'reactViteConfig',
  serverState: ['tanstackQueryConfig'],
});

function changeFor(level: string, serverState: boolean, unitTests = true): StackChange | undefined {
  return CHANGES.find(
    (change) =>
      change.when['level'] === level &&
      change.when['server-state'] === serverState &&
      change.when['forms'] === false &&
      change.when['unit-tests'] === unitTests &&
      change.when['styling'] === 'tailwind' &&
      change.when['ui'] === 'shadcn' &&
      change.when['i18n'] !== 'none',
  );
}

describe('serverStateExtends', () => {
  it('wraps an extends line that is too long without server state too', () => {
    assert.deepStrictEqual(changeFor('permissive', false)?.edits, [
      {
        file: 'oxlint.config.ts',
        replace: `extends: [${PERMISSIVE_CONFIGS.join(', ')}],`,
        with: [
          'extends: [',
          "    typescriptConfig('permissive'),",
          '    reactViteConfig,',
          '    shadcnConfig,',
          '    tailwindConfig,',
          '    i18nextConfig,',
          '    testingConfig,',
          '  ],',
        ].join('\n'),
      },
    ]);
  });

  it('adds the server state configs to the line when there is a server state', () => {
    const replace = changeFor('brutal', true)?.edits?.[0];
    assert.ok(replace !== undefined && 'replace' in replace);
    assert.match(replace.replace, /reactViteConfig, tanstackQueryConfig, shadcnConfig/u);
  });

  it('leaves a line that fits as it is', () => {
    assert.strictEqual(changeFor('brutal', false, false), undefined);
  });
});
