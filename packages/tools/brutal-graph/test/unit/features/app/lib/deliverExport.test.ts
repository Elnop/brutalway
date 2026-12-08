import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PNG_TOO_LARGE } from '#src/features/app/configs/AppConfig.ts';
import type { ExportDocument, ExportRequest } from '#src/features/app/AppTypes.ts';
import { deliverExport } from '#src/features/app/lib/deliverExport.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';
import { recordingDelivery } from '#test/support/lib/recordingDelivery.ts';

const NAMING = { project: 'synthetic', view: 'cycles', cwd: '' };

function documentOf(widen = 0): ExportDocument {
  const { frame } = exportScene();
  const body = { ...frame.body, w: frame.body.w + widen };
  return { title: 't', frame: { ...frame, body, width: frame.width + widen }, svg: '<svg/>' };
}

async function deliver(request: ExportRequest, document = documentOf()) {
  const recorder = recordingDelivery();
  const status = await deliverExport(recorder.delivery, document, NAMING, request);
  return { status, calls: recorder.calls };
}

describe('deliverExport', () => {
  it('downloads the svg under the sanitized name', async () => {
    const { status, calls } = await deliver({ format: 'svg', framing: 'all', action: 'download' });
    assert.equal(status.kind, 'done');
    assert.deepEqual(calls.downloads, [{ name: 'synthetic-cycles.svg', type: 'image/svg+xml' }]);
  });

  it('copies the png instead of downloading it when asked', async () => {
    const { status, calls } = await deliver({ format: 'png', framing: 'all', action: 'copy' });
    assert.equal(status.kind, 'done');
    assert.equal(calls.copies, 1);
    assert.equal(calls.downloads.length, 0);
  });

  it('refuses a png that is too large', async () => {
    const request: ExportRequest = { format: 'png', framing: 'all', action: 'download' };
    const { status, calls } = await deliver(request, documentOf(20_000));
    assert.deepEqual(status, { kind: 'failed', message: PNG_TOO_LARGE });
    assert.equal(calls.renders.length, 0);
  });
});
