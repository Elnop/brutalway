import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { dropMissingTestFromDeps } from '#src/features/scaffolding/lib/dropMissingTestFromDeps.ts';

function projectWithDeps(deps: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'deps-test-'));
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ scripts: { deps } }));
  return dir;
}

function depsOf(dir: string): string {
  return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts.deps;
}

describe('dropMissingTestFromDeps', () => {
  it('stops depcruise from reading a test folder the project does not have', () => {
    const dir = projectWithDeps('depcruise --output-type err-long src test');
    dropMissingTestFromDeps(dir);
    assert.equal(depsOf(dir), 'depcruise --output-type err-long src');
  });

  it('keeps the folders that follow the test folder', () => {
    const dir = projectWithDeps('depcruise --output-type err-long src test third-party');
    dropMissingTestFromDeps(dir);
    assert.equal(depsOf(dir), 'depcruise --output-type err-long src third-party');
  });

  it('keeps the test folder when it exists', () => {
    const dir = projectWithDeps('depcruise --output-type err-long src test');
    mkdirSync(join(dir, 'test'));
    dropMissingTestFromDeps(dir);
    assert.equal(depsOf(dir), 'depcruise --output-type err-long src test');
  });

  it('leaves a project without a deps script alone', () => {
    const dir = mkdtempSync(join(tmpdir(), 'deps-test-'));
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ scripts: {} }));
    assert.doesNotThrow(() => {
      dropMissingTestFromDeps(dir);
    });
  });
});
