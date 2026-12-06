import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { formatJson } from '#src/features/scaffolding/lib/formatJson.ts';
import { LOCAL_ROOT } from '#src/features/scaffolding/ScaffoldConfig.ts';

describe('formatJson', () => {
  it('leaves the JSON configs of the vite template as Prettier formats them', () => {
    for (const file of ['knip.json', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.test.json']) {
      const template = readFileSync(join(LOCAL_ROOT, 'templates', 'vite', file), 'utf8');
      assert.equal(formatJson(template, file), template, file);
    }
  });

  it('puts one entry per line in an array longer than 200 columns', () => {
    const names = Array.from({ length: 12 }, (_, index) => `@scope/package-number-${index}`);
    const formatted = formatJson(JSON.stringify({ ignoreDependencies: names }), 'knip.json');
    const lines = names.map(
      (name, index) => `    "${name}"${index === names.length - 1 ? '' : ','}`,
    );
    assert.equal(formatted, `{\n  "ignoreDependencies": [\n${lines.join('\n')}\n  ]\n}\n`);
  });

  it('puts an array that fits back on one line, with objects written inline', () => {
    const formatted = formatJson(
      '{"in":[\n"src",\n"e2e"\n],"refs":[{"p":"a"},{"p":"b"}],"out":[]}',
      'tsconfig.json',
    );
    assert.equal(
      formatted,
      '{\n  "in": ["src", "e2e"],\n  "refs": [{ "p": "a" }, { "p": "b" }],\n  "out": []\n}\n',
    );
  });
});
