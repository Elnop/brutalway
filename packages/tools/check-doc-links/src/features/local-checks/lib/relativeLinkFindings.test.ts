import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { relativeLinkFindings } from '#src/features/local-checks/lib/relativeLinkFindings.ts';

function project(files: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'relative-links-'));
  for (const file of files) {
    const path = join(root, file);
    if (file.endsWith('/')) {
      mkdirSync(path, { recursive: true });
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, '');
    }
  }
  return root;
}

function summary(content: string, files: string[]): string[] {
  const findings = relativeLinkFindings({ path: 'docs/a.md', content }, project(files));
  return findings.map((finding) => `${finding.rule} ${finding.line} ${finding.target}`);
}

describe('relativeLinkFindings', () => {
  it('a link to a present file is fine, and to an absent one is reported', () => {
    assert.deepEqual(summary('[x](b.md)', ['docs/b.md']), []);
    assert.deepEqual(summary('[x](b.md)', []), ['broken-link 1 b.md']);
  });

  it('the finding names the doc and carries the message', () => {
    const [finding] = relativeLinkFindings(
      { path: 'docs/a.md', content: '[x](b.md)' },
      project([]),
    );
    assert.equal(finding?.doc, 'docs/a.md');
    assert.equal(
      finding?.message,
      'docs/a.md:1 links to b.md, which does not exist in the project: fix the link or remove it.',
    );
  });

  it('images and definitions are checked, with the line of the definition', () => {
    assert.deepEqual(summary('![i](img/p.png)\n\n[d]: ./c.md\n', []), [
      'broken-link 1 img/p.png',
      'broken-link 3 ./c.md',
    ]);
  });

  it('a folder is a valid target', () => {
    assert.deepEqual(summary('[x](sub/)', ['docs/sub/']), []);
  });

  it('the query, the fragment and percent-encoding are ignored', () => {
    assert.deepEqual(summary('[x](b%20c.md?v=1#top)', ['docs/b c.md']), []);
  });

  it('a link starting with a slash resolves from the project root', () => {
    assert.deepEqual(summary('[x](/README.md)', ['README.md']), []);
    assert.deepEqual(summary('[x](/README.md)', ['docs/README.md']), ['broken-link 1 /README.md']);
  });

  it('links with a scheme, starting with two slashes or to a fragment are not reported', () => {
    const content = '[a](https://a.b/c) [b](mailto:a@b.c) [c](//cdn/x.js) [d](#top)';
    assert.deepEqual(summary(content, []), []);
  });

  it('a link inside a fenced code block is not reported', () => {
    assert.deepEqual(summary('```md\n[x](gone.md)\n```\n', []), []);
  });
});
