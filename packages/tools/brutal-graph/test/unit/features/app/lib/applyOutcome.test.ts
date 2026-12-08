import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyOutcome } from '#src/features/app/lib/applyOutcome.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';

function setup(): { events: string[]; writes: string[]; link: LinkBinding } {
  const writes: string[] = [];
  const link: LinkBinding = {
    view: 'hot',
    fragment: '#hot',
    revision: 0,
    onWrite: (mode, fragment) => writes.push(`${mode} ${fragment}`),
    onIgnored: () => undefined,
  };
  return { events: [], writes, link };
}

describe('applyOutcome', () => {
  it('dispatches the event of the outcome', () => {
    const { events, writes, link } = setup();
    applyOutcome(link, (event: string) => events.push(event), { event: 'go' });
    assert.deepEqual(events, ['go']);
    assert.deepEqual(writes, []);
  });

  it('pushes the fragment of a jump', () => {
    const { events, writes, link } = setup();
    applyOutcome(link, (event: string) => events.push(event), { jump: '#simple' });
    assert.deepEqual(events, []);
    assert.deepEqual(writes, ['push #simple']);
  });

  it('does nothing for a null outcome', () => {
    const { events, writes, link } = setup();
    applyOutcome(link, (event: string) => events.push(event), null);
    assert.deepEqual([...events, ...writes], []);
  });
});
