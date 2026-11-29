import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { e2ePortOf, withE2ePort } from '#src/features/matrix/lib/withE2ePort.ts';

describe('withE2ePort', () => {
  it('gives every run of every stack its own port', () => {
    assert.notEqual(e2ePortOf(0, 5), e2ePortOf(1, 5));
    assert.notEqual(e2ePortOf(1, 5), e2ePortOf(1, 6));
  });

  it('moves the preview server and its url to the port of the run', () => {
    const dir = mkdtempSync(join(tmpdir(), 'e2e-port-'));
    const config = join(dir, 'playwright.config.ts');
    writeFileSync(config, "const URL = 'http://localhost:4173/'; run('--port 4173');");
    withE2ePort(dir, 20_007);
    assert.equal(
      readFileSync(config, 'utf8'),
      "const URL = 'http://localhost:20007/'; run('--port 20007');",
    );
  });

  it('leaves a project without Playwright alone', () => {
    assert.doesNotThrow(() => {
      withE2ePort(mkdtempSync(join(tmpdir(), 'e2e-port-')), 20_000);
    });
  });
});
