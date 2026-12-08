import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { INITIAL_EXPORT_STATE } from '#src/features/app/configs/AppConfig.ts';
import { exportReducer } from '#src/features/app/lib/exportReducer.ts';

describe('exportReducer', () => {
  it('starts closed, as SVG, on what is seen', () => {
    assert.deepEqual(INITIAL_EXPORT_STATE, {
      open: false,
      format: 'svg',
      framing: 'view',
      status: { kind: 'idle', message: '' },
    });
  });

  it('opens and closes the menu, clearing the last message when it opens', () => {
    const failed = { kind: 'failed' as const, message: 'x' };
    const closed = { ...INITIAL_EXPORT_STATE, status: failed };
    const opened = exportReducer(closed, { type: 'toggle' });
    assert.equal(opened.open, true);
    assert.equal(opened.status.kind, 'idle');
    assert.equal(exportReducer(opened, { type: 'close' }).open, false);
    assert.equal(exportReducer(opened, { type: 'toggle' }).open, false);
  });

  it('changes the format or the framing and forgets the last message', () => {
    const done = { ...INITIAL_EXPORT_STATE, status: { kind: 'done' as const, message: 'ok' } };
    const png = exportReducer(done, { type: 'format', format: 'png' });
    assert.equal(png.format, 'png');
    assert.equal(png.status.kind, 'idle');
    assert.equal(exportReducer(png, { type: 'framing', framing: 'all' }).framing, 'all');
  });

  it('records the status of a run', () => {
    const status = { kind: 'busy' as const, message: '' };
    assert.deepEqual(
      exportReducer(INITIAL_EXPORT_STATE, { type: 'status', status }).status,
      status,
    );
  });
});
