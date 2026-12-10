import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FRONTEND_UI_AND_STYLING } from '#src/features/stacks/configs/frontendChangesConfig.ts';

const shadcnEdits = FRONTEND_UI_AND_STYLING.filter((change) => change.when['ui'] === 'shadcn')
  .flatMap((change) => change.edits ?? [])
  .filter((edit) => 'with' in edit);

describe('the shadcn change', () => {
  it('edits no alint file', () => {
    assert.deepEqual(
      shadcnEdits.filter((edit) => edit.file === '.alint.yml'),
      [],
    );
  });

  it('names third-party as an optional glob in the deps script', () => {
    const edit = shadcnEdits.find(
      (candidate) => candidate.file === 'package.json' && candidate.replace.includes('err-long'),
    );
    assert.ok(edit);
    assert.equal(edit.replace, 'err-long src \\"@(test)\\"');
    assert.equal(edit.with, 'err-long src \\"@(test)\\" \\"@(third-party)\\"');
  });

  it('adds third-party/ to the doc path prefixes', () => {
    const edit = shadcnEdits.find(
      (candidate) => candidate.file === 'package.json' && candidate.with.includes('third-party/'),
    );
    assert.ok(edit);
    assert.match(edit.replace, /"pathPrefixes"/u);
  });

  it('allows the shadcn folder in third-party/ for check-repo', () => {
    assert.ok(
      shadcnEdits.some(
        (edit) =>
          edit.file === 'package.json' &&
          edit.with.includes('"allowedSubfolders": { "third-party": ["shadcn"] }'),
      ),
    );
  });
});

describe('the frontend changes', () => {
  it('pin no agent-hook version, the template provides it', () => {
    assert.deepEqual(
      FRONTEND_UI_AND_STYLING.filter(
        (change) => change.addDevDependencies?.['@brutalway/agent-hook'] !== undefined,
      ),
      [],
    );
  });
});
