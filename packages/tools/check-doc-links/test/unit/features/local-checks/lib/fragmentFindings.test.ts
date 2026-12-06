import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fragmentFindings } from '#src/features/local-checks/lib/fragmentFindings.ts';

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'fragments-'));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  return root;
}

function summary(content: string, files: Record<string, string>): string[] {
  const findings = fragmentFindings({ path: 'docs/a.md', content }, project(files));
  return findings.map((finding) => `${finding.rule} ${finding.line} ${finding.target}`);
}

describe('fragmentFindings', () => {
  it('a fragment of the same file must match a heading, repeats being numbered', () => {
    const headings = '## Hello World\n## Hello World\n';
    assert.deepEqual(summary(`${headings}[x](#hello-world-1)`, {}), []);
    assert.deepEqual(summary(`${headings}[x](#nope)`, {}), ['broken-fragment 3 #nope']);
  });

  it('a fragment of another markdown file is matched without case, and decoded', () => {
    const files = { 'docs/b.md': '## Setup\n## Café\n' };
    assert.deepEqual(summary('[x](b.md#SETUP) [y](b.md#caf%C3%A9)', files), []);
    assert.deepEqual(summary('[x](b.md#other)', files), ['broken-fragment 1 b.md#other']);
  });

  it('the finding carries the message', () => {
    const [finding] = fragmentFindings(
      { path: 'README.md', content: '[x](docs/a.md#missing)' },
      project({ 'docs/a.md': '# A\n' }),
    );
    const where = 'README.md:1 links to docs/a.md#missing';
    assert.equal(
      finding?.message,
      `${where}, but docs/a.md has no heading or anchor #missing: fix the fragment.`,
    );
  });

  it('a missing file or a file that is not markdown gives no fragment finding', () => {
    assert.deepEqual(summary('[x](b.md#frag) [y](code.ts#L10)', { 'docs/code.ts': '' }), []);
  });

  it('a link without fragment, or with an empty one, gives nothing', () => {
    assert.deepEqual(summary('[x](b.md) [y](b.md#)', { 'docs/b.md': '# B\n' }), []);
  });
});
