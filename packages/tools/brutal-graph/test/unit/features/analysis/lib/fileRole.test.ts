import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileRole } from '#src/features/analysis/lib/fileRole.ts';
import type { Role } from '#src/shared/graph-format/GraphTypes.ts';

const CASES: Array<[string, Role]> = [
  ['src/math.test.ts', 'test'],
  ['test/helpers.ts', 'test'],
  ['src/app.css', 'style'],
  ['README.md', 'content'],
  ['src/locales/fr.ts', 'content'],
  ['src/main.tsx', 'entry'],
  ['app/page.tsx', 'entry'],
  ['src/pages/home.ts', 'entry'],
  ['src/CoreTypes.ts', 'types'],
  ['src/types/shape.ts', 'types'],
  ['src/globals.d.ts', 'types'],
  ['src/RolesConfig.ts', 'config'],
  ['vite.config.ts', 'config'],
  ['src/configs/limits.ts', 'config'],
  ['src/useCounter.ts', 'hook'],
  ['src/ui/Button.tsx', 'component'],
  ['src/math.ts', 'module'],
];

describe('fileRole', () => {
  for (const [path, role] of CASES) {
    it(`gives ${path} the role ${role}`, () => {
      assert.equal(fileRole(path), role);
    });
  }

  it('lets test win over every other role', () => {
    assert.equal(fileRole('e2e/main.tsx'), 'test');
  });
});
