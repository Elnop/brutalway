import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { allowedSubfolderViolations } from '#src/features/subfolders/allowedSubfolderViolations.ts';

const ALLOWED = { 'third-party': ['shadcn'] };

describe('allowedSubfolderViolations', () => {
  it('accepts an allowed subfolder at any depth', () => {
    assert.deepEqual(
      allowedSubfolderViolations(
        ['third-party/shadcn/button.tsx', 'third-party/shadcn/ui/deep/x.ts'],
        ALLOWED,
      ),
      [],
    );
  });

  it('reports a subfolder that is not allowed once', () => {
    const violations = allowedSubfolderViolations(
      ['third-party/other/a.ts', 'third-party/other/b.ts'],
      ALLOWED,
    );
    assert.equal(violations.length, 1);
    assert.equal(violations[0]?.rule, 'not-an-allowed-subfolder');
    assert.equal(violations[0]?.path, 'third-party/other');
    assert.match(
      violations[0]?.message ?? '',
      /^third-party\/other is not an allowed subfolder of third-party\/, /u,
    );
  });

  it('reports a file sitting directly in the folder', () => {
    const violations = allowedSubfolderViolations(['third-party/.gitkeep'], ALLOWED);
    assert.equal(violations.length, 1);
    assert.equal(violations[0]?.rule, 'loose-file');
    assert.equal(violations[0]?.path, 'third-party/.gitkeep');
    assert.match(
      violations[0]?.message ?? '',
      /^third-party\/\.gitkeep sits directly in third-party\/, which /u,
    );
  });

  it('anchors the folder at the root', () => {
    assert.deepEqual(allowedSubfolderViolations(['src/third-party/x.ts'], ALLOWED), []);
  });

  it('gives nothing for an empty setting', () => {
    assert.deepEqual(allowedSubfolderViolations(['third-party/x.ts'], {}), []);
  });

  it('enforces every key', () => {
    const violations = allowedSubfolderViolations(['a/z/f.ts', 'b/z/f.ts'], {
      a: ['x'],
      b: ['y'],
    });
    assert.deepEqual(
      violations.map((violation) => violation.path),
      ['a/z', 'b/z'],
    );
  });
});
